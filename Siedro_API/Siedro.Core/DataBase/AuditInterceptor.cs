using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Siedro.Core.Models;
using System;
using System.Threading;
using System.Threading.Tasks;

namespace Siedro.Core.DataBase
{
    public class AuditInterceptor : SaveChangesInterceptor
    {
        public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData,
            InterceptionResult<int> result,
            CancellationToken cancellationToken = default)
        {
            PreencherDatas(eventData.Context);
            return base.SavingChangesAsync(eventData, result, cancellationToken);
        }

        public override InterceptionResult<int> SavingChanges(
            DbContextEventData eventData,
            InterceptionResult<int> result)
        {
            PreencherDatas(eventData.Context);
            return base.SavingChanges(eventData, result);
        }

        private static void PreencherDatas(DbContext dbContext)
        {
            if (dbContext is null) return;

            var agora = DateTime.UtcNow;
            foreach (var entry in dbContext.ChangeTracker.Entries<IAuditavel>())
            {
                if (entry.State == EntityState.Added)
                {
                    entry.Entity.CreatedAt = agora;
                    entry.Entity.UpdatedAt = agora;
                }
                else if (entry.State == EntityState.Modified)
                {
                    entry.Entity.UpdatedAt = agora;
                }
            }
        }
    }
}
