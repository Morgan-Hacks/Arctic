using MorganHacks.Directory.Domain;
using Npgsql;
namespace MorganHacks.Directory.Data;

public sealed partial class DirectoryStore
{
    public async Task<Photo?> FindPhoto(Guid id, CancellationToken ct)
    {
        await using var cmd = db.CreateCommand("SELECT id,person_id,event_id,storage_key,status FROM directory.photos WHERE id=@id"); cmd.Parameters.AddWithValue("id", id);
        await using var r = await cmd.ExecuteReaderAsync(ct); return await r.ReadAsync(ct) ? new(r.GetGuid(0), r.GetGuid(1), r.GetGuid(2), r.GetString(3), r.GetString(4)) : null;
    }
    public async Task AddPhoto(Guid id, Guid person, Guid eventId, string key, byte[] bytes, IPhotoStorage storage, CancellationToken ct)
    {
        // The row is committed before the upload, so the lock other directory saves
        // wait behind is held for two queries and not for a network upload. The id
        // reaches the caller only after the upload, so nobody can attach a row
        // whose blob is missing, and Cleanup finds whatever a failure leaves.
        await using (var c = await db.OpenConnectionAsync(ct))
        {
            await using var tx = await c.BeginTransactionAsync(ct); await Lock(c, tx, eventId, person, ct);
            await using var count = new NpgsqlCommand("SELECT count(*) FROM directory.photos WHERE person_id=@person AND status<>'failed' AND created_at>now()-interval '1 hour'", c, tx); count.Parameters.AddWithValue("person", person);
            if ((long)(await count.ExecuteScalarAsync(ct))! >= 10) throw new DirectoryConflict("You have reached the photo upload limit. Try again in an hour.");
            await using var cmd = new NpgsqlCommand("INSERT INTO directory.photos(id,person_id,event_id,storage_key,width,height,bytes,status) VALUES(@id,@person,@event,@key,400,400,@bytes,'pending')", c, tx);
            cmd.Parameters.AddWithValue("id", id); cmd.Parameters.AddWithValue("person", person); cmd.Parameters.AddWithValue("event", eventId); cmd.Parameters.AddWithValue("key", key); cmd.Parameters.AddWithValue("bytes", bytes.Length);
            await cmd.ExecuteNonQueryAsync(ct);
            await tx.CommitAsync(ct);
        }
        // The row is never deleted on failure: a Put that threw may still have landed
        // (lost response), and the row is the only way Cleanup finds that blob.
        try { await storage.Put(key, bytes, ct); }
        // Storage's fault, so it should not cost the person one of their ten an hour.
        // A request the caller dropped stays pending and counts, or cancelling
        // mid-upload would be a way around the limit.
        catch (Exception) when (!ct.IsCancellationRequested)
        {
            // Best effort: if this fails too the row stays pending, which only costs a count.
            try { await using var fail = db.CreateCommand("UPDATE directory.photos SET status='failed' WHERE id=@id AND status='pending'"); fail.Parameters.AddWithValue("id", id); await fail.ExecuteNonQueryAsync(CancellationToken.None); } catch (Exception) { }
            throw;
        }
    }
    public async Task<int> Cleanup(IPhotoStorage storage, CancellationToken ct)
    {
        await using var c = await db.OpenConnectionAsync(ct); await using var tx = await c.BeginTransactionAsync(ct);
        await using var cmd = new NpgsqlCommand("SELECT id,storage_key FROM directory.photos WHERE status IN ('pending','failed') AND created_at<now()-interval '24 hours' FOR UPDATE SKIP LOCKED", c, tx);
        var pending = new List<(Guid Id, string Key)>(); await using (var r = await cmd.ExecuteReaderAsync(ct)) { while (await r.ReadAsync(ct)) pending.Add((r.GetGuid(0), r.GetString(1))); }
        foreach (var p in pending) { await storage.DeletePending(p.Key, ct); await using var delete = new NpgsqlCommand("DELETE FROM directory.photos WHERE id=@id AND status IN ('pending','failed')", c, tx); delete.Parameters.AddWithValue("id", p.Id); await delete.ExecuteNonQueryAsync(ct); }
        await tx.CommitAsync(ct); return pending.Count;
    }
}
