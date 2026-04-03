using BuildLah.Data.Core;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public class NoTenantUnitOfWork : ITenantUnitOfWork, IDisposable
    {
        public NoTenantUnitOfWork()
        {
        }

        public virtual IRepository<TEntity> GetRepository<TEntity>() where TEntity : class, IEntity
        {
            return null;
        }

        public virtual void AutoDetectChangesOn()
        {
        }

        public virtual void AutoDetectChangesOff()
        {
        }

        public virtual void BeginTransaction()
        {
        }

        public virtual void CommitTransaction()
        {
        }

        public virtual void RollbackTransaction()
        {
        }

        public virtual Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            return null;
        }

        public virtual int ExecuteSqlCommand(string command, params string[] parameters)
        {
            return 0;
        }

        public virtual async Task<int> ExecuteSqlCommandAsync(string command, params string[] parameters)
        {
            return 0;
        }

        #region Dispose implementation

        private bool _disposed = false;
        /// <summary>
        /// Protected Virtual Dispose method
        /// </summary>
        /// <param name="disposing"></param>
        protected virtual void Dispose(bool disposing)
        {
        }

        /// <summary>
        /// Dispose method
        /// </summary>
        public void Dispose()
        {
        }

        #endregion
    }
}
