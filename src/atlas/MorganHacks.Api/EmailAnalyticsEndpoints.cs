using MorganHacks.Identity;
using MorganHacks.Identity.Domain;
using MorganHacks.Identity.Services;
using MorganHacks.Lark.Data.Data;

namespace MorganHacks.Api;

public static class EmailAnalyticsEndpoints
{
    public static IEndpointRouteBuilder MapEmailAnalytics(this IEndpointRouteBuilder app)
    {
        app.MapGet("/admin/analytics/email", async (
            EmailAnalyticsStore analytics, EmailAnalyticsCache cache, CancellationToken ct) =>
            Results.Ok(await cache.GetAsync("email-analytics", analytics.ReadAsync, ct)))
            .RequirePermission(Permission.EmailViewStats);
        app.MapGet("/admin/analytics/email/campaigns", async (
            HttpContext http, EmailAnalyticsStore analytics, PermissionService permissions,
            EmailAnalyticsCache cache, CancellationToken ct) =>
        {
            var effective = await permissions.ForAsync(http.PersonId(), ct);
            var previews = effective.Can(Permission.EmailManageTemplates);

            // Keyed by whether previews are included, so a viewer without
            // template access is never served the answer made for one with it.
            return Results.Ok(new
            {
                campaigns = await cache.GetAsync(
                    $"email-analytics-campaigns:{previews}", c => analytics.ReadBestCampaignsAsync(previews, c), ct)
            });
        }).RequirePermission(Permission.EmailViewStats);
        return app;
    }
}
