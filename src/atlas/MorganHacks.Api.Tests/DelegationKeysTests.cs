using Azure;
using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;
using MorganHacks.Applications.Storage;

namespace MorganHacks.Api.Tests;

public sealed class DelegationKeysTests
{
    private static readonly DateTimeOffset Now = DateTimeOffset.UtcNow;

    [Fact]
    public async Task A_burst_of_first_requests_asks_azure_once()
    {
        var keys = new DelegationKeys();
        var service = new CountingService { Hold = new(TaskCreationOptions.RunContinuationsAsynchronously) };
        var asks = Enumerable.Range(0, 20).Select(_ => keys.ForAsync(service, Now.AddMinutes(5), default)).ToArray();
        service.Hold.SetResult();
        var got = await Task.WhenAll(asks);

        Assert.Equal(1, service.Requests);
        Assert.All(got, key => Assert.Same(got[0], key));
    }

    [Fact]
    public async Task A_key_is_fetched_again_only_when_it_no_longer_covers_the_link()
    {
        var keys = new DelegationKeys();
        var service = new CountingService();
        // Asked for the link's five minutes, five of skew and fifteen of reuse.
        await keys.ForAsync(service, Now.AddMinutes(5), default);
        await keys.ForAsync(service, Now.AddMinutes(20), default);
        Assert.Equal(1, service.Requests);

        // Past what the key covers once skew is added, and a burst there shares too.
        await Task.WhenAll(Enumerable.Range(0, 20).Select(_ => keys.ForAsync(service, Now.AddMinutes(21), default)));
        Assert.Equal(2, service.Requests);
    }

    [Fact]
    public async Task A_failed_or_cancelled_fetch_is_not_kept_and_the_next_ask_tries_again()
    {
        var keys = new DelegationKeys();
        var service = new CountingService { Fail = true };
        await Assert.ThrowsAsync<RequestFailedException>(() => keys.ForAsync(service, Now.AddMinutes(5), default));
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => keys.ForAsync(service, Now.AddMinutes(5), new CancellationToken(true)));

        service.Fail = false;
        Assert.NotNull(await keys.ForAsync(service, Now.AddMinutes(5), default));
        Assert.Equal(2, service.Requests);
    }

    private sealed class CountingService : BlobServiceClient
    {
        public int Requests;
        public bool Fail;
        public TaskCompletionSource? Hold;

        public override async Task<Response<UserDelegationKey>> GetUserDelegationKeyAsync(
            DateTimeOffset? startsOn, DateTimeOffset expiresOn, CancellationToken cancellationToken = default)
        {
            Interlocked.Increment(ref Requests);
            if (Hold is not null) await Hold.Task;
            if (Fail) throw new RequestFailedException("storage is down");
            return Response.FromValue(BlobsModelFactory.UserDelegationKey(
                "oid", "tid", startsOn ?? Now, expiresOn, "b", "2025-11-05", "value"), null!);
        }
    }
}
