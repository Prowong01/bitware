using BuildLah.MasterLog.Services;
using BuildLah.Api.Models;
using BuildLah.Authentication.Services;
using BuildLah.BaseDevice.Services;
using BuildLah.BaseUser.Services;
using BuildLah.Inventory.Services;
using BuildLah.Jwt.Services;
using BuildLah.Lead.Services;
using BuildLah.Library.Handles;
using BuildLah.Payment.Services;
using BuildLah.Product.Services;
using BuildLah.Project.Services;
using BuildLah.Subscription.Services;
using BuildLah.Tenant.Domains;
using BuildLah.Tenant.Services;
using BuildLah.TenantLog.Services;
using BuildLah.ThirdParty.Services;
using BuildLah.User.Domains;
using BuildLah.User.Services;
using Hangfire;
using Hangfire.SqlServer;
using BuildLah.CacheServices.Services;
using BuildLah.AzureDatabaseService.Services;
using BuildLah.Attachment.Services;
using BuildLah.Dashboard.Services;
using BuildLah.Document.Services;
using BuildLah.Notification.Services;

namespace BuildLah.API.StartupExtensions
{
    public static class ServiceExtension
    {
        public static IServiceCollection AddServices(this IServiceCollection services)
        {
            services
                .AddScoped<ITenantAuthenticationService, TenantAuthenticationService>()
                .AddScoped<IMasterWorkContext, MasterWorkContext>()
                .AddScoped<ITenantWorkContext, TenantWorkContext>()
                .AddScoped<IBaseDeviceService<TenantDevice>, BaseDeviceService<TenantDevice>>()
                .AddScoped<ITenantBaseUserService<TenantUser, TenantRole>, TenantBaseUserService<TenantUser, TenantRole>>()
                .AddScoped<IProductService, ProductService>()
                .AddScoped<ISubscriptionService, SubscriptionService>()
                .AddScoped<ITenantResolver, TenantResolver>()
                .AddScoped<IUserService, UserService>()
                .AddScoped<IItemService, ItemService>()
                .AddScoped<ILeadService, LeadService>()
                .AddScoped<IProjectService, ProjectService>()
                .AddScoped<IPaymentTermService, PaymentTermService>()
                .AddScoped<IClientInvoiceService, ClientInvoiceService>()
                .AddScoped<IClientPaymentService, ClientPaymentService>()
                .AddScoped<IVendorInvoiceService, VendorInvoiceService>()
                .AddScoped<IVendorPaymentService, VendorPaymentService>()
                .AddScoped<IPaymentService, PaymentService>()
                .AddScoped<ITenantService, TenantService>()
                .AddScoped<ICompanyBankDetailsService, CompanyBankDetailsService>()
                .AddScoped<IDocumentPrefixSettingsService, DocumentPrefixSettingsService>()
                .AddScoped<IThirdPartyService, ThirdPartyService>()
                .AddScoped<IMasterLogService, MasterLogServices>()
                .AddScoped<ITenantLogService, TenantLogService>()
                .AddScoped<ICategoryService, CategoryService>()
                .AddScoped<IPoolService, PoolService>()
                .AddScoped<IAttachmentService, AttachmentService>()
                .AddScoped<IFolderService, FolderService>()
                .AddScoped<ICategoryService, CategoryService>()
                .AddScoped<IDocumentService, DocumentService>()
                .AddScoped<IDashboardService, DashboardService>()
                .AddScoped<INotificationService, NotificationService>();

            services
                .AddTransient<HttpClientLoggingHandler>() // must use transient
                .AddTransient<IEncryptionService, EncryptionService>();

            return services;
        }

        public static IServiceCollection AddHangfire(this IServiceCollection services, IConfiguration configuration)
        {
            GlobalJobFilters.Filters.Add(new AutomaticRetryAttribute
            {
                Attempts = 1,
                DelaysInSeconds = new int[] { 60 },
                OnAttemptsExceeded = AttemptsExceededAction.Delete,
            });

            services.AddHangfire(config => config
                .SetDataCompatibilityLevel(CompatibilityLevel.Version_170)
                .UseSimpleAssemblyNameTypeSerializer()
                .UseRecommendedSerializerSettings()
                .UseSqlServerStorage(configuration.GetConnectionString("DBConnection"), new SqlServerStorageOptions
                {
                    CommandBatchMaxTimeout = TimeSpan.FromMinutes(5),
                    SlidingInvisibilityTimeout = TimeSpan.FromMinutes(5),
                    QueuePollInterval = TimeSpan.FromMinutes(1),
                    UseRecommendedIsolationLevel = true,
                    UsePageLocksOnDequeue = true,
                    DisableGlobalLocks = true,
                }));

            services.AddHangfireServer(config =>
            {
                config.SchedulePollingInterval = TimeSpan.FromMinutes(1);
            });

            return services;
        }
    }
}
