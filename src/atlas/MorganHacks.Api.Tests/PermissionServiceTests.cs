using System.Net;
using System.Reflection;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using MorganHacks.Identity.Data;
using MorganHacks.Identity.Services;

namespace MorganHacks.Api.Tests;

public class PermissionServiceTests(ApplicationsDatabase db) : IClassFixture<ApplicationsDatabase>
{
    [Fact]
    public async Task Asking_twice_in_one_request_reads_the_database_once()
    {
        var counting = DispatchProxy.Create<IIdentityStore, CountingStore>();
        ((CountingStore)(object)counting).Inner = new PostgresIdentityStore(db.DataSource);
        var permissions = new PermissionService(counting, TimeProvider.System);
        var person = Guid.NewGuid();

        var first = await permissions.ForAsync(person);
        var second = await permissions.ForAsync(person);
        await permissions.ForAsync(Guid.NewGuid());

        Assert.Same(first, second);
        Assert.Equal(2, ((CountingStore)(object)counting).Reads);
    }

    [Fact]
    public async Task A_request_checked_at_the_gate_and_in_the_handler_reads_once_and_the_next_request_reads_again()
    {
        var counting = DispatchProxy.Create<IIdentityStore, CountingStore>();
        var count = (CountingStore)(object)counting;
        count.Inner = new PostgresIdentityStore(db.DataSource);
        using var app = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseSetting("ConnectionStrings:Postgres", db.ConnectionString);
            b.ConfigureTestServices(s => s.AddSingleton(counting));
        });
        using var client = app.CreateClient(new WebApplicationFactoryClientOptions { HandleCookies = false });
        var person = await db.AddPersonAsync($"permissions-{Guid.NewGuid():N}@example.test");
        await db.GrantAsync(person, "email.view_stats");
        using var scope = app.Services.CreateScope();
        var session = await scope.ServiceProvider.GetRequiredService<SessionService>().StartAsync(person);
        client.DefaultRequestHeaders.Add("Cookie", $"mh_session={session}");

        // This route asks at its permission gate and again in its handler.
        count.Reads = 0;
        Assert.Equal(HttpStatusCode.OK, (await client.GetAsync("/admin/analytics/email/campaigns")).StatusCode);
        Assert.Equal(1, count.Reads);

        // Nothing is carried to the next request: a permission taken away is gone.
        await using var revoke = db.DataSource.CreateCommand("DELETE FROM identity.grants WHERE person_id=@p");
        revoke.Parameters.AddWithValue("p", person);
        await revoke.ExecuteNonQueryAsync();
        Assert.Equal(HttpStatusCode.Forbidden, (await client.GetAsync("/admin/analytics/email/campaigns")).StatusCode);
        Assert.Equal(2, count.Reads);
    }

    public class CountingStore : DispatchProxy
    {
        public IIdentityStore Inner = null!;
        public int Reads;

        protected override object? Invoke(MethodInfo? method, object?[]? args)
        {
            if (method!.Name == nameof(IIdentityStore.GetPermissionContextAsync))
            {
                Reads++;
            }

            return method.Invoke(Inner, args);
        }
    }
}
