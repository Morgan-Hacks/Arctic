using System.Reflection;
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
