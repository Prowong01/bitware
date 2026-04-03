using AngleSharp;
using AspNetCoreRateLimit;
using BuildLah.API.DbSeeds;
using BuildLah.API.Middlewares;
using BuildLah.API.StartupExtensions;
using BuildLah.Attachment.Models;
using BuildLah.Document.Models;
using BuildLah.Project.Models;
using BuildLah.Commons;
using BuildLah.Commons.Enums;
using BuildLah.EfCore;
using BuildLah.EmailServices.Models;
using BuildLah.Jwt.Models;
using BuildLah.Jwt.Services;
using BuildLah.Library.Constants;
using BuildLah.Library.Core;
using BuildLah.Library.Middlewares;
using BuildLah.Library.Reflections;
using BuildLah.Tenant.Domains;
using BuildLah.User.Domains;
using FluentValidation;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Logging;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using NLog;
using NLog.LayoutRenderers;
using NLog.Web;
using System.Net;

var builder = WebApplication.CreateBuilder(args);

// NLog: Setup NLog for Dependency injection
var configuringFileName = "nlog.config";
var environmentSpecificLogFileName = $"nlog.{Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT")}.config";

if (File.Exists(environmentSpecificLogFileName))
{
    configuringFileName = environmentSpecificLogFileName;
}

// Custom LayoutRenderer registrations (same as your snippet)
LogManager.Setup().SetupExtensions(ext =>
{
    ext.RegisterLayoutRenderer("log-filename", (logEvent) =>
    {
        var localNow = DateTime.UtcNow.AddHours(8);
        var reverseSorting = 99999999 - int.Parse($"{localNow:yyyyMMdd}");
        return $"BuidLahLogx{reverseSorting}x{localNow:yyyyMMdd}";
    });

    ext.RegisterLayoutRenderer("log-rowkey", (logEvent) =>
    {
        var reverseSorting = long.MaxValue - DateTime.UtcNow.Ticks;
        return $"{reverseSorting}.{Guid.NewGuid():N}";
    });
});

// Setup NLog for Dependency injection
var logger = LogManager.Setup().LoadConfigurationFromFile(configuringFileName).GetCurrentClassLogger();

builder.Host.UseNLog();

try
{
    logger.Debug("Application started");
    
    var services = builder.Services;
    var configuration = builder.Configuration;
    var env = builder.Environment;

    // Type Finder 
    var typeFinder = new AppDomainTypeFinder();
    typeFinder.LoadMatchingAssemblies(typeFinder.App.BaseDirectory);

    // JSON & MVC
    services.AddControllers()
        .AddNewtonsoftJson(options =>
        {
            options.SerializerSettings.ContractResolver = new CamelCasePropertyNamesContractResolver();
            options.SerializerSettings.DateTimeZoneHandling = DateTimeZoneHandling.Utc;
            options.SerializerSettings.NullValueHandling = NullValueHandling.Ignore;
        });

    // Configuration Bindings
    services.Configure<MasterJwtSettings>(configuration.GetSection(nameof(MasterJwtSettings)));
    services.Configure<TenantJwtSettings>(configuration.GetSection(nameof(TenantJwtSettings)));
    services.Configure<AppSettings>(configuration.GetSection(nameof(AppSettings)));
    services.Configure<ProjectDefaultSettings>(configuration.GetSection(nameof(ProjectDefaultSettings)));
    services.Configure<List<SmtpSettings>>(configuration.GetSection(nameof(SmtpSettings)));
    services.Configure<IpRateLimitOptions>(configuration.GetSection("IpRateLimiting")); //load general configuration from appsettings.json
    services.Configure<AttachmentSettings>(configuration.GetSection(nameof(AttachmentSettings)));
    services.Configure<DocumentSettings>(configuration.GetSection(nameof(DocumentSettings)));
    services.Configure<PaymentTermSettings>(configuration.GetSection(nameof(PaymentTermSettings)));

    // Singleton Services
    services
        .AddSingleton<IHttpContextAccessor, HttpContextAccessor>()
        .AddSingleton<IAuthorizationHandler, UserPolicyAuthorizationHandler>()
        .AddSingleton<IErrorMessages, ErrorMessages>()
        .AddSingleton<IRateLimitConfiguration, RateLimitConfiguration>();

    // Custom Extensions
    services
        .AddMyLocalization()
        .AddSqlServer(configuration)
        .AddAzureDatabaseService()
        .AddCacheServices()
        .AddSendGridApiEmailService(configuration)
        .AddServices()
        .AddCustomAuthentication(configuration)
        .AddTenantSqlServer(configuration)
        .AddAutoMapperExtension(typeFinder)
        .AddMasterIdentity(env)
        .AddTenantIdentity(env)
        .AddHttpClientServices(configuration)
        .AddAzureStorageService()
        .AddSwaggerUI()
        .AddHangfire(configuration); ;

    // Store rate limit counters and ip rules
    services.AddMemoryCache();
    // Load configuration from appsettings.json
    services.AddOptions();
    // Inject counter and rules stores
    services.AddInMemoryRateLimiting();
    // Inject wkhtmltopdf library
    //services.AddWkhtmltopdf("Libraries");
    //services.AddDataProtectionWithKeyVault(Configuration);
    services.AddHealthChecks();

    // Build app
    var app = builder.Build();

    // Seed Data
    //using (var scope = app.Services.CreateScope())
    //{
    //    var scopedServices = scope.ServiceProvider;
    //    var masterUow = new MasterUnitOfWork(builder.Configuration.GetConnectionString("DbConnection"));
    //    var settings = scopedServices.GetRequiredService<IOptionsMonitor<ProjectDefaultSettings>>().CurrentValue;

    //    if (settings.IsDbSeed)
    //    {
    //        var masterUserManager = scopedServices.GetService<UserManager<User>>();
    //        await DbSeed.SeedMasterData(masterUserManager, masterUow);
    //        //await DbSeed.SeedTenantData(masterUow);
    //    }
    //}

    // Middleware Pipeline
    app.UseForwardedHeaders();

    if (!env.IsProduction())
    {
        IdentityModelEventSource.ShowPII = true;
        app.UseDeveloperExceptionPage();
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "V1 API");
            c.RoutePrefix = string.Empty;
        });
    }
    else
    {
        app.UseHsts();
    }

    app.UseRequestLocalization();
    app.UseMiddleware<RequestLoggingMiddleware>();
    app.UseMiddleware<TenantMiddleware>();

    app.UseExceptionHandler(err =>
    {
        err.Run(async context =>
        {
            context.Response.ContentType = "application/json";
            var feature = context.Features.Get<IExceptionHandlerFeature>();
            if (feature != null)
            {
                var errors = context.RequestServices.GetService<IErrorMessages>();
                if ((uint)feature.Error.HResult == 0x80070005)
                {
                    context.Response.StatusCode = (int)HttpStatusCode.Unauthorized;
                    await context.Response.WriteAsync(JsonConvert.SerializeObject(new { Error = errors.Unauthorized(ErrorCode.AUTHORIZATION_REQUIRED.ToString()) }));
                }
                else
                {
                    context.Response.StatusCode = (int)HttpStatusCode.InternalServerError;
                    await context.Response.WriteAsync(JsonConvert.SerializeObject(new { Error = errors.Exception(JsonConvert.SerializeObject(feature.Error), feature.Path) }));
                }
            }
        });
    });

    app.UseHttpsRedirection();

    app.UseRouting();

    app.UseMiddleware<CustomIpRateLimitMiddleware>();

    var corsList = configuration.GetSection(AppSettingConstants.CorsOrigin).Get<string[]>();
    app.UseCors(builder =>
    {
        builder.WithOrigins(corsList)
            .AllowAnyHeader()
            .AllowAnyMethod()
            .AllowCredentials();
    });

    app.UseAuthentication();
    app.UseAuthorization();

    app.MapControllers();
    app.MapHealthChecks("/health");

    var appSettings = app.Services.GetRequiredService<IOptionsMonitor<AppSettings>>();
    app.UseHangfire(appSettings.CurrentValue);

    app.Run();
}
catch (Exception ex)
{
    logger.Error(ex, "Stopped program because of exception");
    throw;
}
finally
{
    LogManager.Shutdown();
}

