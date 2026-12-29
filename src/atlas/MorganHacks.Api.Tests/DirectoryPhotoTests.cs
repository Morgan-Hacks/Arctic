using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using MorganHacks.Directory;
using MorganHacks.Directory.Contracts;
using MorganHacks.Directory.Data;
using MorganHacks.Directory.Domain;
using MorganHacks.Identity.Services;
namespace MorganHacks.Api.Tests;

public partial class DirectoryEndpointTests
{
    [Fact]
    public async Task Foreign_photo_cannot_be_attached_and_only_old_pending_photos_are_cleaned()
    {
        var a = await Hacker(); var b = await Hacker(eventId: a.Event); await Join(a.Cookie); await Join(b.Cookie);
        var id = Guid.NewGuid(); await Store.AddPhoto(id, b.Person, b.Event, "fixture/foreign", [1, 2, 3], photos, default);
        var p = (await Store.Mine(a.Person, a.Event, default))!;
        Assert.Equal(HttpStatusCode.Conflict, (await Send("PUT", "/portal/directory/profile", a.Cookie, p.Fields with { PhotoId = id })).StatusCode);
        var bp = (await Store.Mine(b.Person, b.Event, default))!; await Store.Save(b.Person, b.Event, bp.Fields with { PhotoId = id }, default);
        var old = Guid.NewGuid(); await Store.AddPhoto(old, a.Person, a.Event, "fixture/pending", [1], photos, default);
        await using (var age = db.DataSource.CreateCommand("UPDATE directory.photos SET created_at=now()-interval '25 hours' WHERE id=ANY(@ids)")) { age.Parameters.AddWithValue("ids", new[] { id, old }); await age.ExecuteNonQueryAsync(); }
        Assert.Equal(1, await Store.Cleanup(photos, default)); Assert.NotNull(await Store.FindPhoto(id, default)); Assert.Null(await Store.FindPhoto(old, default));
        await Store.Moderate(b.Event, a.Person, bp.Id, "hide", "reason", null, default);
        Assert.Equal(HttpStatusCode.NotFound, (await Send("GET", $"/portal/directory/photos/{id}", a.Cookie)).StatusCode);
        var org = await db.AddPersonAsync($"photo-org-{Guid.NewGuid():N}@example.com"); Assert.Equal(HttpStatusCode.OK, (await Send("GET", $"/portal/directory/photos/{id}", await Cookie(org))).StatusCode);
        await Store.Moderate(b.Event, org, bp.Id, "remove-photo", null, null, default);
        Assert.Equal(HttpStatusCode.NotFound, (await Send("GET", $"/portal/directory/photos/{id}", b.Cookie)).StatusCode);
    }
}

public partial class DirectoryEndpointTests
{
    [Fact]
    public async Task Uploads_are_processed_without_replacing_the_current_photo_until_saved()
    {
        var hacker = await Hacker();
        await Join(hacker.Cookie);
        var original = Guid.NewGuid();
        await Store.AddPhoto(original, hacker.Person, hacker.Event, "fixture/existing", [1, 2, 3], photos, default);
        var profile = (await Store.Mine(hacker.Person, hacker.Event, default))!;
        await Store.Save(hacker.Person, hacker.Event, profile.Fields with { PhotoId = original }, default);
        var request = new HttpRequestMessage(HttpMethod.Post, "/portal/directory/profile/photo");
        request.Headers.Add("Cookie", hacker.Cookie);
        request.Content = new MultipartFormDataContent { { new ByteArrayContent(DirectoryImageFixtures.Png()), "file", "photo.png" } };
        var response = await app.CreateClient(new() { HandleCookies = false }).SendAsync(request);
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var uploaded = (await Body(response)).GetProperty("photoId").GetGuid();
        var row = await Store.FindPhoto(uploaded, default);
        Assert.NotNull(row);
        using var stored = await photos.Open(row.StorageKey, default);
        using var image = SkiaSharp.SKBitmap.Decode(stored);
        Assert.Equal(400, image.Width);
        Assert.Equal(400, image.Height);
        Assert.Equal(original, (await Store.Mine(hacker.Person, hacker.Event, default))!.Fields.PhotoId);
        await using var count = db.DataSource.CreateCommand("SELECT count(*) FROM directory.photos WHERE person_id=@person");
        count.Parameters.AddWithValue("person", hacker.Person);
        Assert.Equal(2L, (long)(await count.ExecuteScalarAsync())!);
        Assert.Equal(HttpStatusCode.OK, (await Send("GET", $"/portal/directory/photos/{original}", hacker.Cookie)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await Send("DELETE", "/portal/directory/profile/photo", hacker.Cookie)).StatusCode);
        Assert.Null((await Store.Mine(hacker.Person, hacker.Event, default))!.Fields.PhotoId);
    }

    [Fact]
    public async Task Uploads_enforce_eligibility_and_archive_rules()
    {
        var ineligible = await Hacker("accepted");
        Assert.Equal(HttpStatusCode.Forbidden, (await Send("POST", "/portal/directory/profile/photo", ineligible.Cookie)).StatusCode);
        var hacker = await Hacker();
        await Join(hacker.Cookie);
        await using var archive = db.DataSource.CreateCommand("UPDATE directory.settings SET archived_at=now() WHERE event_id=@event");
        archive.Parameters.AddWithValue("event", hacker.Event);
        await archive.ExecuteNonQueryAsync();
        Assert.Equal(HttpStatusCode.Conflict, (await Send("POST", "/portal/directory/profile/photo", hacker.Cookie)).StatusCode);
    }
}

public partial class DirectoryEndpointTests
{
    [Fact]
    public async Task A_failed_upload_stays_findable_until_cleanup_removes_its_blob()
    {
        var hacker = await Hacker();
        var id = Guid.NewGuid();
        // The upload lands and then reports failure, as a lost response would.
        var storage = new FlakyStorage { PutThrowsAfterStoring = true };
        await Assert.ThrowsAsync<IOException>(() => Store.AddPhoto(id, hacker.Person, hacker.Event, "fixture/ambiguous", [1], storage, default));
        Assert.True(storage.Exists);
        Assert.Equal("failed", (await Store.FindPhoto(id, default))!.Status);
        await using var age = db.DataSource.CreateCommand("UPDATE directory.photos SET created_at=now()-interval '25 hours' WHERE id=@id");
        age.Parameters.AddWithValue("id", id);
        await age.ExecuteNonQueryAsync();

        // A cleanup that cannot reach storage keeps the row, so the next one can retry.
        storage.DeleteThrows = true;
        await Assert.ThrowsAsync<IOException>(() => Store.Cleanup(storage, default));
        Assert.NotNull(await Store.FindPhoto(id, default));
        storage.DeleteThrows = false;
        await Store.Cleanup(storage, default);
        Assert.False(storage.Exists);
        Assert.Null(await Store.FindPhoto(id, default));
    }

    [Fact]
    public async Task A_slow_upload_does_not_hold_up_the_same_persons_next_save()
    {
        var hacker = await Hacker();
        var storage = new FlakyStorage { Hold = new(TaskCreationOptions.RunContinuationsAsynchronously) };
        var slow = Store.AddPhoto(Guid.NewGuid(), hacker.Person, hacker.Event, "fixture/slow", [1], storage, default);
        try
        {
            // Wait until the slow upload is inside storage, so it certainly took the lock first.
            await storage.Started.Task.WaitAsync(TimeSpan.FromSeconds(30));
            // Takes the same lock; before, it waited for the upload above to finish.
            await Store.AddPhoto(Guid.NewGuid(), hacker.Person, hacker.Event, "fixture/fast", [1], new FlakyStorage(), default).WaitAsync(TimeSpan.FromSeconds(30));
            Assert.False(slow.IsCompleted);
        }
        finally { storage.Hold.SetResult(); }
        await slow;
    }

    [Fact]
    public async Task Uploads_storage_refused_do_not_count_toward_the_hourly_limit_but_dropped_ones_do()
    {
        var hacker = await Hacker();
        var down = new FlakyStorage { PutThrowsAfterStoring = true };
        for (var i = 0; i < 12; i++)
            await Assert.ThrowsAsync<IOException>(() => Store.AddPhoto(Guid.NewGuid(), hacker.Person, hacker.Event, $"fixture/refused-{i}", [1], down, default));

        // A failed row can never be attached to a profile, and a request the caller
        // dropped still counts, so cancelling is no way around the limit.
        using var dropped = new CancellationTokenSource();
        var cancelling = new FlakyStorage { Cancel = dropped };
        var droppedId = Guid.NewGuid();
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => Store.AddPhoto(droppedId, hacker.Person, hacker.Event, "fixture/dropped", [1], cancelling, dropped.Token));
        Assert.Equal("pending", (await Store.FindPhoto(droppedId, default))!.Status);

        for (var i = 0; i < 9; i++)
            await Store.AddPhoto(Guid.NewGuid(), hacker.Person, hacker.Event, $"fixture/good-{i}", [1], new FlakyStorage(), default);
        await Assert.ThrowsAsync<DirectoryConflict>(() => Store.AddPhoto(Guid.NewGuid(), hacker.Person, hacker.Event, "fixture/eleventh", [1], new FlakyStorage(), default));
    }

    private sealed class FlakyStorage : IPhotoStorage
    {
        public bool Exists, PutThrowsAfterStoring, DeleteThrows;
        public TaskCompletionSource? Hold;
        public readonly TaskCompletionSource Started = new(TaskCreationOptions.RunContinuationsAsynchronously);
        public CancellationTokenSource? Cancel;
        public async Task Put(string key, byte[] bytes, CancellationToken ct)
        {
            Started.TrySetResult();
            if (Hold is not null) await Hold.Task;
            if (Cancel is not null) { await Cancel.CancelAsync(); ct.ThrowIfCancellationRequested(); }
            Exists = true;
            if (PutThrowsAfterStoring) throw new IOException("Upload landed; the response was lost.");
        }
        public Task<Stream> Open(string key, CancellationToken ct) => throw new IOException();
        public Task DeletePending(string key, CancellationToken ct)
        {
            if (DeleteThrows) throw new IOException("storage is down");
            Exists = false;
            return Task.CompletedTask;
        }
    }
}
