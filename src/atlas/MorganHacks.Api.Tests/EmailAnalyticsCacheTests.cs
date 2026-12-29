namespace MorganHacks.Api.Tests;

public sealed class EmailAnalyticsCacheTests
{
    private readonly Clock _clock = new();

    [Fact]
    public async Task Requests_that_arrive_together_share_one_read()
    {
        var cache = new EmailAnalyticsCache(_clock);
        var hold = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var reads = 0;
        var asks = Enumerable.Range(0, 20).Select(_ => cache.GetAsync("totals", async _ =>
        {
            Interlocked.Increment(ref reads);
            await hold.Task;
            return "answer";
        }, default)).ToArray();
        hold.SetResult();

        Assert.All(await Task.WhenAll(asks), answer => Assert.Equal("answer", answer));
        Assert.Equal(1, reads);
    }

    [Fact]
    public async Task An_answer_is_kept_for_a_minute_and_then_read_again()
    {
        var cache = new EmailAnalyticsCache(_clock);
        var reads = 0;
        Task<string> Ask() => cache.GetAsync("totals", _ => Task.FromResult($"read {++reads}"), default);

        Assert.Equal("read 1", await Ask());
        _clock.Now += TimeSpan.FromSeconds(59);
        Assert.Equal("read 1", await Ask());
        _clock.Now += TimeSpan.FromSeconds(1);
        // Past the minute, and a burst there shares one read too.
        Assert.All(await Task.WhenAll(Enumerable.Range(0, 20).Select(_ => Ask())), answer => Assert.Equal("read 2", answer));
    }

    [Fact]
    public async Task Each_key_keeps_its_own_answer()
    {
        var cache = new EmailAnalyticsCache(_clock);
        Assert.Equal("with previews", await cache.GetAsync("campaigns:True", _ => Task.FromResult("with previews"), default));
        Assert.Equal("without", await cache.GetAsync("campaigns:False", _ => Task.FromResult("without"), default));
        Assert.Equal("with previews", await cache.GetAsync("campaigns:True", _ => Task.FromResult("never read"), default));
    }

    [Fact]
    public async Task A_failed_or_cancelled_read_is_not_kept()
    {
        var cache = new EmailAnalyticsCache(_clock);
        await Assert.ThrowsAsync<IOException>(() => cache.GetAsync<string>("totals", _ => throw new IOException("database is down"), default));
        await Assert.ThrowsAnyAsync<OperationCanceledException>(() => cache.GetAsync<string>(
            "totals", c => Task.FromCanceled<string>(c), new CancellationTokenSource(0).Token));
        Assert.Equal("answer", await cache.GetAsync("totals", _ => Task.FromResult("answer"), default));
    }

    private sealed class Clock : TimeProvider
    {
        public DateTimeOffset Now = DateTimeOffset.UnixEpoch;
        public override DateTimeOffset GetUtcNow() => Now;
    }
}
