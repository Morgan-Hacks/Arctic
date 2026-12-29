using MorganHacks.Identity.Domain;

namespace MorganHacks.Identity.Services;

/// <summary>
/// Answers what one person may do, right now.
/// </summary>
/// <remarks>
/// Scoped, so one instance serves one request, and it remembers its answer for
/// that request. The permission gate asks first and a handler that needs the
/// same answer to shape its response asks again; the second ask is free.
/// <para>
/// "Right now" therefore means "as of this request's first ask". A handler that
/// changes somebody's permissions and then needs their new ones must read them
/// from the store, not from here. Nothing does today.
/// </para>
/// </remarks>
public sealed class PermissionService(IIdentityStore store, TimeProvider clock)
{
    private readonly Dictionary<Guid, EffectivePermissions> _asked = [];

    public async Task<EffectivePermissions> ForAsync(
        Guid personId, CancellationToken ct = default)
    {
        if (_asked.TryGetValue(personId, out var known))
        {
            return known;
        }

        var (memberships, grants, baselines) =
            await store.GetPermissionContextAsync(personId, ct);

        return _asked[personId] = EffectivePermissions.Resolve(
            memberships, grants, baselines, clock.GetUtcNow());
    }
}
