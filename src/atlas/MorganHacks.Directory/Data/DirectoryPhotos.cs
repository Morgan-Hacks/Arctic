using MorganHacks.Directory.Domain;
using Npgsql;
namespace MorganHacks.Directory.Data;

public sealed partial class DirectoryStore
{
    public async Task<Photo?> FindPhoto(Guid id, CancellationToken ct)
    {
        await using var cmd = db.CreateCommand("SELECT id,person_id,event_id,storage_key,status FROM directory.photos WHERE id=@id"); cmd.Parameters.AddWithValue("id", id);
        await using var r = await cmd.ExecuteReaderAsync(ct); return await r.ReadAsync(ct) ? new(r.GetGuid(0), r.GetGuid(1), r.GetGuid(2), r.GetString(3), r.GetString(4)) : null;
    }
    public async Task AddPhoto(Guid id, Guid person, Guid eventId, string key, byte[] bytes, IPhotoStorage storage, CancellationToken ct)
    {
        // The row is committed before the upload, so the lock other directory saves
        // wait behind is held for two queries and not for a network upload. The id
        // reaches the caller only after the upload, so nobody can attach a row
        // whose blob is missing, and Cleanup finds whatever a failure leaves.
        await using (var c = await db.OpenConnectionAsync(ct))
        {
            await using var tx = await c.BeginTransactionAsync(ct); await Lock(c, tx, eventId, person, ct);
            await using var count = new NpgsqlCommand("SELECT count(*) FROM directory.photos WHERE person_id=@person AND created_at>now()-interval '1 hour'", c, tx); count.Parameters.AddWithValue("person", person);
            if ((long)(await count.ExecuteScalarAsync(ct))! >= 10) throw new DirectoryConflict("You have reached the photo upload limit. Try again in an hour.");
            await using var cmd = new NpgsqlCommand("INSERT INTO directory.photos(id,person_id,event_id,storage_key,width,height,bytes,status) VALUES(@id,@person,@event,@key,400,400,@bytes,'pending')", c, tx);
            cmd.Parameters.AddWithValue("id", id); cmd.Parameters.AddWithValue("person", person); cmd.Parameters.AddWithValue("event", eventId); cmd.Parameters.AddWithValue("key", key); cmd.Parameters.AddWithValue("bytes", bytes.Length);
            await cmd.ExecuteNonQueryAsync(ct);
            await tx.CommitAsync(ct);
        }
        try { await storage.Put(key, bytes, ct); }
        catch
        {
            // Best effort, so a failed upload does not count against the hourly limit.
            // The row is left for Cleanup if this fails too, and the blob is never
            // deleted here: a Put that reported failure may still have landed.
            try { await using var undo = db.CreateCommand("DELETE FROM directory.photos WHERE id=@id AND status='pending'"); undo.Parameters.AddWithValue("id", id); await undo.ExecuteNonQueryAsync(CancellationToken.None); } catch (NpgsqlException) { }
            throw;
        }
    }
    public async Task<int> Cleanup(IPhotoStorage storage, CancellationToken ct)
    {
        await using var c = await db.OpenConnectionAsync(ct); await using var tx = await c.BeginTransactionAsync(ct);
        await using var cmd = new NpgsqlCommand("SELECT id,storage_key FROM directory.photos WHERE status='pending' AND created_at<now()-interval '24 hours' FOR UPDATE SKIP LOCKED", c, tx);
        var pending = new List<(Guid Id, string Key)>(); await using (var r = await cmd.ExecuteReaderAsync(ct)) { while (await r.ReadAsync(ct)) pending.Add((r.GetGuid(0), r.GetString(1))); }
        foreach (var p in pending) { await storage.DeletePending(p.Key, ct); await using var delete = new NpgsqlCommand("DELETE FROM directory.photos WHERE id=@id AND status='pending'", c, tx); delete.Parameters.AddWithValue("id", p.Id); await delete.ExecuteNonQueryAsync(ct); }
        await tx.CommitAsync(ct); return pending.Count;
    }
}
