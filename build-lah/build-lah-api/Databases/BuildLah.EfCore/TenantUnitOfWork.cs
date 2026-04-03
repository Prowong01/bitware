using BuildLah.Data.Core;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public class TenantUnitOfWork : ITenantUnitOfWork, IDisposable
    {
        private readonly TenantDbContext _context;
        private readonly List<RepositoryBase> _repositoryCollection;

        public TenantUnitOfWork(string connectionString)
        {
            var optionsBuilder = new DbContextOptionsBuilder<TenantDbContext>();
            optionsBuilder.UseSqlServer(connectionString);

            _context = new TenantDbContext(optionsBuilder.Options);
            _repositoryCollection = new List<RepositoryBase>();
        }

        public virtual IRepository<TEntity> GetRepository<TEntity>() where TEntity : class, IEntity
        {
            var repository = _repositoryCollection.FirstOrDefault(o => (o is IRepository<TEntity>));
            if (repository == null)
            {
                repository = new SqlRepository<DbContext, TEntity>(_context);
                _repositoryCollection.Add(repository);
            }
            return (IRepository<TEntity>)repository;
        }

        public virtual void AutoDetectChangesOn()
        {
            _context.ChangeTracker.AutoDetectChangesEnabled = true;
        }

        public virtual void AutoDetectChangesOff()
        {
            _context.ChangeTracker.AutoDetectChangesEnabled = false;
        }

        public virtual void BeginTransaction()
        {
            if (_context.Database.CurrentTransaction == null)
                _context.Database.BeginTransaction();
        }

        public virtual void CommitTransaction()
        {
            _context.Database.CurrentTransaction.Commit();
        }

        public virtual void RollbackTransaction()
        {
            _context.Database.CurrentTransaction.Rollback();
        }

        public virtual Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            return _context.SaveChangesAsync(cancellationToken);
        }

        public virtual int ExecuteSqlCommand(string command, params string[] parameters)
        {
            return _context.Database.ExecuteSqlRaw(command, parameters);
        }

        public virtual async Task<int> ExecuteSqlCommandAsync(string command, params string[] parameters)
        {
            return await _context.Database.ExecuteSqlRawAsync(command, parameters);
        }

        //public virtual List<T> ExecuteStoredProcedure<T>(string name, params SqlParameter[] sqlParameters) where T : class
        //{
        //    string query = ParameterizeStoredProcedureQuery(name, sqlParameters);
        //    return _context.Query<T>().FromSql(query, sqlParameters).ToList();
        //}

        //public virtual async Task<List<T>> ExecuteStoredProcedureAsync<T>(string name, params SqlParameter[] sqlParameters) where T : class
        //{
        //    string query = ParameterizeStoredProcedureQuery(name, sqlParameters);
        //    return await _context.Query<T>().FromSql(query, sqlParameters).ToListAsync();
        //}

        //protected virtual string ParameterizeStoredProcedureQuery(string name, SqlParameter[] sqlParameters)
        //{
        //    var builder = new StringBuilder();
        //    builder.Append(name);
        //    foreach (var param in sqlParameters)
        //    {
        //        var paramName = $"param_{ param.ParameterName}";
        //        builder.Append($" @{param.ParameterName} = @{paramName},");
        //        param.ParameterName = paramName;
        //    }

        //    return builder.ToString().TrimEnd(',');
        //}

        #region Dispose implementation

        private bool _disposed = false;
        /// <summary>
        /// Protected Virtual Dispose method
        /// </summary>
        /// <param name="disposing"></param>
        protected virtual void Dispose(bool disposing)
        {
            if (!_disposed)
            {
                if (disposing)
                {
                    _context.Dispose();
                }
            }
            _disposed = true;
        }

        /// <summary>
        /// Dispose method
        /// </summary>
        public void Dispose()
        {
            Dispose(true);
            GC.SuppressFinalize(this);
        }

        #endregion
    }
}
