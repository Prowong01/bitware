using Microsoft.OpenApi.Models;

namespace BuildLah.API.StartupExtensions
{
    public static class SwaggerExtension
    {
        public static IServiceCollection AddSwaggerUI(this IServiceCollection services)
        {
            services.AddSwaggerGen(swagger =>
            {
                swagger.SwaggerDoc("v1", new OpenApiInfo
                {
                    Version = "v1",
                    Title = "API",
                    Description = "Digital Registry API Listing",
                    TermsOfService = null,
                    Contact = null,
                    License = null
                });

                // To Enable X-Tenant-ID 
                swagger.AddSecurityDefinition("X-Tenant_ID", new OpenApiSecurityScheme
                            {
                                Name = "X-Tenant-ID",
                                In = ParameterLocation.Header,
                                Type = SecuritySchemeType.ApiKey,
                                Description = "Custom Tenant ID header"
                            });

                swagger.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Name = "X-Tenant_ID",
                            In = ParameterLocation.Header,
                            Type = SecuritySchemeType.ApiKey,
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "X-Tenant_ID"
                            }
                        },
                        new string[] { }
                    }
                });

                // To Enable authorization using Swagger (JWT)
                swagger.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme()
                {
                    Name = "Authorization",
                    Type = SecuritySchemeType.ApiKey,
                    Scheme = "Bearer",
                    BearerFormat = "JWT",
                    In = ParameterLocation.Header,
                    Description = "JWT Authorization header using the Bearer scheme. \r\n\r\n Enter 'Bearer' [space] and then your token in the text input below.\r\n\r\nExample: \"Bearer 12345abcdef\""
                });
                swagger.AddSecurityRequirement(new OpenApiSecurityRequirement
                {
                    {
                        new OpenApiSecurityScheme
                        {
                            Reference = new OpenApiReference
                            {
                                Type = ReferenceType.SecurityScheme,
                                Id = "Bearer"
                            }
                        },
                        new string[] { }
                    }
                });
            });
            return services;
        }
    }
}
