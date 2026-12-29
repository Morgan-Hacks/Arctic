using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace MorganHacks.Applications.Storage;

/// <summary>
/// Keeps one user delegation key and hands it out until it is too old to
/// cover the link being signed.
/// </summary>
/// <remarks>
/// Fetching a key is a network call to Azure, and a list of forty photos used
/// to make forty of them one after another. A key is asked for
/// <see cref="Reuse"/> longer than the link needs, so every link signed in
/// that time shares it. Each link still carries its own expiry; the key's only
/// bounds how long this process can go on signing without asking again.
/// <para>
/// The cost is in revocation: after the identity's role is taken away, this
/// process can go on signing with the key it holds for up to
/// <see cref="Reuse"/>. That is on top of Azure's own delay, which caches
/// keys and role assignments and never stopped new links at once.
/// </para>
/// </remarks>
internal sealed class DelegationKeys
{
    private static readonly TimeSpan Reuse = TimeSpan.FromMinutes(15);

    // Clock skew either side, so a link is not refused for being a few
    // seconds in the future against a server that disagrees.
    private static readonly TimeSpan Skew = TimeSpan.FromMinutes(5);

    private volatile UserDelegationKey? _key;

    // One fetch at a time, so a burst of first requests shares one key
    // instead of each asking Azure for its own.
    private readonly SemaphoreSlim _refresh = new(1, 1);

    public async Task<UserDelegationKey> ForAsync(
        BlobServiceClient service, DateTimeOffset linkExpiresAt, CancellationToken ct)
    {
        var key = _key;
        if (Covers(key, linkExpiresAt)) return key;

        await _refresh.WaitAsync(ct);
        try
        {
            // Whoever held the gate before us may have fetched one that fits.
            key = _key;
            if (Covers(key, linkExpiresAt)) return key;

            // A failure throws past the assignment, so the next caller asks again.
            key = await service.GetUserDelegationKeyAsync(
                DateTimeOffset.UtcNow - Skew, linkExpiresAt + Skew + Reuse, ct);
            _key = key;
            return key;
        }
        finally
        {
            _refresh.Release();
        }
    }

    private static bool Covers([System.Diagnostics.CodeAnalysis.NotNullWhen(true)] UserDelegationKey? key, DateTimeOffset linkExpiresAt) =>
        key is not null && key.SignedExpiresOn >= linkExpiresAt + Skew;
}
