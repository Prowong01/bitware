using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Data.Core
{
    /// <summary>
    /// Provides repository pattern for the entity
    /// </summary>
    /// <typeparam name="TEntity">Entity</typeparam>
    public interface IRepository<TEntity> : IRepository
    {
        /// <summary>
        /// Insert entity
        /// </summary>
        /// <param name="entity">Entity</param>
        void Insert(TEntity entity);

        /// <summary>
        /// Insert entity (Asynchronous)
        /// </summary>
        /// <param name="entity">Entity</param>
        /// <returns>Task</returns>
        Task InsertAsync(TEntity entity);

        /// <summary>
        /// Insert entities
        /// </summary>
        /// <param name="entities">Entities</param>
        void Insert(IEnumerable<TEntity> entities);

        /// <summary>
        /// Insert entities (Asynchronous)
        /// </summary>
        /// <param name="entities">Entities</param>
        /// <returns>Task</returns>
        Task InsertAsync(IEnumerable<TEntity> entities);

        /// <summary>
        /// Update entity
        /// </summary>
        /// <param name="entity">entity</param>
        void Update(TEntity entity);

        /// <summary>
        /// Update entity (Asynchronous)
        /// </summary>
        /// <param name="entity">entity</param>
        /// <returns>Task</returns>
        Task UpdateAsync(TEntity entity);

        /// <summary>
        /// Update entities
        /// </summary>
        /// <param name="entities">entities</param>
        void Update(IEnumerable<TEntity> entities);

        /// <summary>
        /// Update entities (Asynchronous)
        /// </summary>
        /// <param name="entities">entities</param>
        /// <returns>Task</returns>
        Task UpdateAsync(IEnumerable<TEntity> entities);

        /// <summary>
        /// Delete entity
        /// </summary>
        /// <param name="entity">Entity</param>
        void Delete(TEntity entity);

        /// <summary>
        /// Delete entity (Asynchronous)
        /// </summary>
        /// <param name="entity">Entity</param>
        /// <returns>Task</returns>
        Task DeleteAsync(TEntity entity);

        /// <summary>
        /// Delete entities
        /// </summary>
        /// <param name="entities">Entities</param>
        void Delete(IEnumerable<TEntity> entities);

        /// <summary>
        /// Delete entities (Asynchronous)
        /// </summary>
        /// <param name="entities">Entities</param>
        /// <returns>Task</returns>
        Task DeleteAsync(IEnumerable<TEntity> entities);

        /// <summary>
        /// Get a table
        /// </summary>
        IQueryable<TEntity> Table(bool isReadOnly);
    }

    public interface IRepository { }
}
