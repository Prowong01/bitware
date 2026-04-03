using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Data.Core
{
    /// <summary>
    /// Unit of work interface
    /// </summary>
    public interface IUnitOfWork
    {
        /// <summary>
        /// Dynamically Get Entity Repository
        /// </summary>
        /// <typeparam name="T"></typeparam>
        /// <returns></returns>
        IRepository<T> GetRepository<T>() where T : class, IEntity;

        /// <summary>
        /// Auto detect changes set to ON
        /// </summary>
        void AutoDetectChangesOn();

        /// <summary>
        /// Auto detect changes set to OFF
        /// </summary>
        void AutoDetectChangesOff();

        /// <summary>
        /// Begin transaction
        /// </summary>
        void BeginTransaction();

        /// <summary>
        /// Commit transaction
        /// </summary>
        void CommitTransaction();

        /// <summary>
        /// Rollback transaction
        /// </summary>
        void RollbackTransaction();

        /// <summary>
        /// Save all changes made in this context
        /// </summary>
        /// <param name="cancellationToken"></param>
        /// <returns></returns>
        Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);

        /// <summary>
        /// Execute sql command
        /// </summary>
        /// <param name="command">Command</param>
        /// <param name="parameters">Parameters</param>
        /// <returns>Number of rows affected</returns>
        int ExecuteSqlCommand(string command, params string[] parameters);

        /// <summary>
        /// Execute sql command asynchronous
        /// </summary>
        /// <param name="command">Command</param>
        /// <param name="parameters">Parameters</param>
        /// <returns>Number of rows affected</returns>
        Task<int> ExecuteSqlCommandAsync(string command, params string[] parameters);

        /// <summary>
        /// Execute stored procedure
        /// </summary>
        /// <typeparam name="T">A class</typeparam>
        /// <param name="name">Name</param>
        /// <param name="sqlParameters">Paramters</param>
        /// <returns>Result</returns>
        //List<T> ExecuteStoredProcedure<T>(string name, params SqlParameter[] sqlParameters) where T : class;

        /// <summary>
        /// Execute stored procedure asynchronous
        /// </summary>
        /// <typeparam name="T">A class</typeparam>
        /// <param name="name">Name</param>
        /// <param name="sqlParameters">Paramters</param>
        /// <returns>Result</returns>
        //Task<List<T>> ExecuteStoredProcedureAsync<T>(string name, params SqlParameter[] sqlParameters) where T : class;
    }

    public interface IMasterUnitOfWork : IUnitOfWork
    {

    }

    public interface ITenantUnitOfWork : IUnitOfWork
    {

    }
}
