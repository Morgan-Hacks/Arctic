using Microsoft.Extensions.Caching.Memory;
using MorganHacks.Identity;
using MorganHacks.Identity.Domain;
using MorganHacks.Identity.Services;
using MorganHacks.Lark.Data.Data;

namespace MorganHacks.Api;

public static class EmailAnalyticsEndpoints
{
    // Both queries aggregate over every message and tracked link ever sent, so
    // their cost grows all season while the page is opened by a handful of
    // people. A minute-old total is indistinguishable from a fresh one here.
    // shortcut: per-replica and time-based only, bound the queries to a window if a minute stops being enough.
    private static readonly TimeSpan Fresh = TimeSpan.FromMinutes(1);

    public static IEndpointRouteBuilder MapEmailAnalytics(this IEndpointRouteBuilder app)
    {
        app.MapGet("/admin/analytics/email", async (
            EmailAnalyticsStore analytics, IMemoryCache cache, CancellationToken ct) =>
            Results.Ok(await cache.GetOrCreateAsync("email-analytics", entry =>
            {
                entry.AbsoluteExpirationRelativeToNow = Fresh;
                return analytics.ReadAsync(ct);
            }))).RequirePermission(Permission.EmailViewStats);
        app.MapGet("/admin/analytics/email/campaigns", async (
            HttpContext http, EmailAnalyticsStore analytics, PermissionService permissions,
            IMemoryCache cache, CancellationToken ct) =>
        {
            var effective = await permissions.ForAsync(http.PersonId(), ct);
            var previews = effective.Can(Permission.EmailManageTemplates);

            // Keyed by whether previews are included, so a viewer without
            // template access is never served the answer made for one with it.
            return Results.Ok(new
            {
                campaigns = await cache.GetOrCreateAsync($"email-analytics-campaigns:{previews}", entry =>
                {
                    entry.AbsoluteExpirationRelativeToNow = Fresh;
                    return analytics.ReadBestCampaignsAsync(previews, ct);
                })
            });
        }).RequirePermission(Permission.EmailViewStats);
        return app;
    }
}
