using BuildLah.Data.Core;
using BuildLah.Library.Reflections;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Mappings;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Reflection;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.EfCore
{
    public class TenantDbContext : IdentityDbContext<TenantUser, TenantRole, Guid, IdentityUserClaim<Guid>, TenantUserRole, IdentityUserLogin<Guid>, IdentityRoleClaim<Guid>, IdentityUserToken<Guid>>
    {
        public TenantDbContext(DbContextOptions<TenantDbContext> options)
            : base(options)
        {
        }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            var typeFinder = new AppDomainTypeFinder();
            typeFinder.LoadMatchingAssemblies(typeFinder.App.BaseDirectory);

            ApplyConfigurations(builder, typeFinder);
            ApplyGlobalSoftDelete(builder, typeFinder);
        }

        /// <summary>
        /// Find IEntityTypeConfiguration<TEntity>() and create builder instance based on the sequence pass in
        /// Invalid sequence will cause inherit entity fail to create correctly
        /// </summary>
        /// <param name="builder"></param>
        /// <param name="typeFinder"></param>
        /// <param name="entity"></param>
        private void CreateDynamicInstance(ModelBuilder builder, AppDomainTypeFinder typeFinder, Type entity)
        {
            var t1 = typeof(IEntityTypeConfiguration<>); // E.g IEntityTypeConfiguration<>
            var t2 = t1.MakeGenericType(entity);//E.g Input entity type IEntityTypeConfiguration<Device>
            var types = typeFinder.FindClassesOfType(t2); // Find exact map with entity type
            foreach (var type in types)
            {
                dynamic configurationInstance = Activator.CreateInstance(type);
                builder.ApplyConfiguration(configurationInstance);
            }
        }

        private void ApplyConfigurations(ModelBuilder builder, AppDomainTypeFinder typeFinder)
        {
            // Separate the entity to base and inherit class. Inherit class need to apply first before base class
            var entityCls = typeFinder.FindClassesOfType(typeof(TenantEntityBase));
            // Rearrange inherit class first then only base class
            var baseType = entityCls.Where(x => x.GetTypeInfo().BaseType.Name.Contains(nameof(TenantEntityBase)));
            var inheritType = entityCls.Except(baseType);
            var concatsType = (inheritType ?? Enumerable.Empty<Type>()).Concat(baseType ?? Enumerable.Empty<Type>());
            foreach (var entity in concatsType)
            {
                CreateDynamicInstance(builder, typeFinder, entity);
            }
            TenantUserMap.CreateIdentityEntityConfiguration(builder);
        }

        private void ApplyGlobalSoftDelete(ModelBuilder builder, AppDomainTypeFinder typeFinder)
        {
            // Allow cascade delete in soft delete case
            foreach (var relationship in builder.Model.GetEntityTypes().SelectMany(e => e.GetForeignKeys()))
                relationship.DeleteBehavior = DeleteBehavior.ClientCascade;

            var deleteEntities = typeFinder.FindClassesOfType(typeof(ITenantDeleteEntity));
            foreach (Type entities in deleteEntities)
            {
                builder.Entity(entities, builder =>
                {
                    builder.Property<bool>("IsDeleted");
                    builder.HasQueryFilter(GenerateQueryFilterExpression(entities));
                });
            }
        }

        private static LambdaExpression GenerateQueryFilterExpression(Type entityType)
        {
            // the following lambda expression should be generated
            // e => !EF.Property<bool>(e, "IsDeleted")); 
            var parameter = Expression.Parameter(entityType, "e"); // e =>

            var fieldName = Expression.Constant("IsDeleted", typeof(string)); // "IsDeleted"

            // EF.Property<bool>(e, "IsDeleted")
            var genericMethodCall = Expression.Call(typeof(EF), "Property", new[] { typeof(bool) }, parameter, fieldName);

            // !EF.Property<bool>(e, "IsDeleted"))
            var not = Expression.Not(genericMethodCall);

            // e => !EF.Property<bool>(e, "IsDeleted"));
            return Expression.Lambda(not, parameter);
        }

        public override int SaveChanges()
        {
            UpdateCreationStatuses();
            UpdateModificationStatuses();
            UpdateSoftDeleteStatuses();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(bool acceptAllChangesOnSuccess, CancellationToken cancellationToken = default)
        {
            UpdateCreationStatuses();
            UpdateModificationStatuses();
            UpdateSoftDeleteStatuses();
            return base.SaveChangesAsync(acceptAllChangesOnSuccess, cancellationToken);
        }

        private void UpdateCreationStatuses()
        {
            ChangeTracker.DetectChanges();
            var markedAsAdded = ChangeTracker.Entries().Where(x => x.State == EntityState.Added && x.Entity is IUpdateEntity);
            foreach (var item in markedAsAdded)
            {
                if (item.Entity is IUpdateEntity entity)
                {
                    entity.CreatedAt = DateTime.UtcNow;
                }
            }
        }

        private void UpdateModificationStatuses()
        {
            ChangeTracker.DetectChanges();
            var markedAsModified = ChangeTracker.Entries().Where(x => x.State == EntityState.Modified && x.Entity is IUpdateEntity);
            foreach (var item in markedAsModified)
            {
                if (item.Entity is IUpdateEntity entity)
                {
                    entity.ModifiedAt = DateTime.UtcNow;
                }
            }
        }

        private void UpdateSoftDeleteStatuses()
        {
            ChangeTracker.DetectChanges();

            var markedAsDeleted = ChangeTracker.Entries().Where(x => x.State == EntityState.Deleted);

            foreach (var item in markedAsDeleted)
            {
                if (item.Entity is ITenantDeleteEntity entity)
                {
                    // EF performance issue. Set the entity to unchanged so detechchanges do not kick in. (if we mark the whole entity as Modified, every field gets sent to Db as an update)
                    item.State = EntityState.Unchanged;
                    // Only update the IsDeleted flag - only this will get sent to the Db
                    entity.IsDeleted = true;
                    entity.DeletedAt = DateTime.UtcNow;
                }
            }
        }
    }
}
