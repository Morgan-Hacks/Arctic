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
/// The cost is in revocation. Taking the identity's role away used to stop new
/// links at once, and now stops them within <see cref="Reuse"/>.
/// </para>
/// </remarks>
internal sealed class DelegationKeys
{
    private static readonly TimeSpan Reuse = TimeSpan.FromMinutes(15);

    // Clock skew either side, so a link is not refused for being a few
    // seconds in the future against a server that disagrees.
    private static readonly TimeSpan Skew = TimeSpan.FromMinutes(5);

    // Unlocked on purpose: two requests racing here fetch two keys, both
    // valid, and the last one written is kept.
    private volatile UserDelegationKey? _key;

    public async Task<UserDelegationKey> ForAsync(
        BlobServiceClient service, DateTimeOffset linkExpiresAt, CancellationToken ct)
    {
        var key = _key;

        if (key is null || key.SignedExpiresOn < linkExpiresAt + Skew)
        {
            key = await service.GetUserDelegationKeyAsync(
                DateTimeOffset.UtcNow - Skew, linkExpiresAt + Skew + Reuse, ct);
            _key = key;
        }

        return key;
    }
}
