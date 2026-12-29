using System.Collections.Concurrent;

namespace MorganHacks.Api;

/// <summary>
/// Keeps each email analytics answer for a minute, and lets one request do
/// the reading while the others that arrived with it wait for its answer.
/// </summary>
/// <remarks>
/// Both queries aggregate over every message and tracked link ever sent, so
/// their cost grows all season while the page is opened by a handful of
/// people. A minute-old total is indistinguishable from a fresh one here.
/// Without the gate, every request that arrives before the first read
/// finishes would start the same full scan again.
/// </remarks>
// shortcut: per-replica and time-based only, bound the queries to a window if a minute stops being enough.
public sealed class EmailAnalyticsCache(TimeProvider clock)
{
    private static readonly TimeSpan Fresh = TimeSpan.FromMinutes(1);

    private readonly ConcurrentDictionary<string, (object Answer, DateTimeOffset ReadAt)> _kept = new();
    private readonly ConcurrentDictionary<string, SemaphoreSlim> _gates = new();

    public async Task<T> GetAsync<T>(string key, Func<CancellationToken, Task<T>> read, CancellationToken ct)
        where T : notnull
    {
        if (Kept<T>(key, out var hit)) return hit;

        var gate = _gates.GetOrAdd(key, _ => new SemaphoreSlim(1, 1));
        await gate.WaitAsync(ct);
        try
        {
            // Whoever held the gate before us has usually just read it.
            if (Kept<T>(key, out var late)) return late;

            // A read that throws or is cancelled keeps nothing, so the next
            // request in line does its own instead of inheriting the failure.
            var answer = await read(ct);
            _kept[key] = (answer, clock.GetUtcNow());
            return answer;
        }
        finally
        {
            gate.Release();
        }
    }

    private bool Kept<T>(string key, [System.Diagnostics.CodeAnalysis.MaybeNullWhen(false)] out T answer)
    {
        var fresh = _kept.TryGetValue(key, out var kept) && clock.GetUtcNow() - kept.ReadAt < Fresh;
        answer = fresh ? (T)kept.Answer : default;
        return fresh;
    }
}
