namespace BuildLah.Data.Core
{
    /// <summary>
    /// Entity base
    /// </summary>
    /// 
    public abstract class MasterEntityBase: IEntity
    {
        /// <summary>
        /// Entity identifier
        /// </summary>
        public Guid Id { get; set; } = Guid.NewGuid();
    }

    public abstract class TenantEntityBase : IEntity
    {
        /// <summary>
        /// Entity identifier
        /// </summary>
        public Guid Id { get; set; } = Guid.NewGuid();
    }
}
