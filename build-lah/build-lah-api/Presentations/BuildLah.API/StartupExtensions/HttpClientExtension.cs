namespace BuildLah.API.StartupExtensions
{
    public static class HttpClientExtension
    {
        //5sec
        private static readonly TimeSpan TIMEOUT = new TimeSpan(0, 0, 5);
        public static IServiceCollection AddHttpClientServices(this IServiceCollection services, IConfiguration configuration)
        {
            // Craate your third party integration client here.
            //var appleOAuthSettings = configuration.GetSection(nameof(AppleOAuthSettings)).Get<AppleOAuthSettings>();
            //var nemBlockchainSettings = configuration.GetSection(nameof(NemBlockchainSettings)).Get<NemBlockchainSettings>();
            //// Third Party Blockchain http client
            //services
            //   .AddHttpClient<INemBlockchainService, LuxTagBlockchainService>(c =>
            //   {
            //       c.BaseAddress = new Uri(nemBlockchainSettings.BaseUrl);
            //       c.Timeout = TIMEOUT;
            //   });

            //services
            //   .AddHttpClient<IFacebookOAuthService, FacebookOAuthService>(c =>
            //   {
            //       // For OAuth/API version:https://developers.facebook.com/docs/apps/versions/
            //       c.BaseAddress = new Uri("https://graph.facebook.com/v11.0/");
            //       c.Timeout = TIMEOUT;
            //   });

            //services
            //  .AddHttpClient<ITwitterOAuthService, TwitterOAuthService>(c =>
            //  {
            //      c.BaseAddress = new Uri("https://api.twitter.com/");
            //      c.Timeout = TIMEOUT;
            //  });
            //services
            //  .AddHttpClient<IAppleOAuthService, AppleOAuthService>(c =>
            //  {
            //      c.BaseAddress = new Uri(appleOAuthSettings.AppleUrl);
            //      c.Timeout = TIMEOUT;
            //  });
            return services;
        }
    }
}
