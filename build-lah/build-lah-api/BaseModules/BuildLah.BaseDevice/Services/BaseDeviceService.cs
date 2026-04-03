using BuildLah.BaseDevice.Domains;
using BuildLah.Data.Core;
//using BuildLah.NotificationServices.Models;
//using BuildLah.NotificationServices.Services;
using AutoMapper;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using BuildLah.BaseDevice.Models;

namespace BuildLah.BaseDevice.Services
{
    public class BaseDeviceService<T> : IBaseDeviceService<T> where T : Domains.BaseDevice
    {
        private const bool ISREGISTERPUSHNOTIFICATION = false;
        private readonly ITenantUnitOfWork _unitOfWork;
        private readonly IServiceScopeFactory _scopeFactory;
        private readonly ILogger<T> _logger;
        private readonly IMapper _mapper;

        public BaseDeviceService(ITenantUnitOfWork unitOfWork,
            IServiceScopeFactory scopeFactory,
            ILogger<T> logger,
            IMapper mapper
            )
        {
            _unitOfWork = unitOfWork;
            _scopeFactory = scopeFactory;
            _logger = logger;
            _mapper = mapper;
        }

        public async Task<bool> RegisterDevice(T device)
        {
            bool isNewDevice = false;
            var existingDevice = await GetDeviceByDeviceNo(device.DeviceNo, false);

            if (existingDevice == null)
            {
                //if (ISREGISTERPUSHNOTIFICATION)
                //{
                //    // registration push notification if is new device
                //    if (device.DeviceType == DeviceType.Android || device.DeviceType == DeviceType.IOS)
                //        await RegisterPushNotification(device);
                //}
                await InsertDeviceAsync(device);
                isNewDevice = true;
            }
            else
            {
                existingDevice.UserId = device.UserId;
                existingDevice.AccessTokenJti = device.AccessTokenJti;
                existingDevice.RefreshTokenJti = device.RefreshTokenJti;
                await UpdateDeviceAsync(existingDevice);
            }
            return isNewDevice;
        }
        public async Task<T> GetDeviceByDeviceNo(string deviceNo, bool isReadOnly = true)
        {
            return await _unitOfWork.GetRepository<T>()
                .Table(isReadOnly)
                .FirstOrDefaultAsync(e => e.DeviceNo == deviceNo);
        }

        public async Task<T> GetDeviceByDeviceNoAndUserId(string deviceNo, Guid userId, bool isReadOnly = true)
        {
            return await _unitOfWork.GetRepository<T>()
                .Table(isReadOnly)
                .FirstOrDefaultAsync(e => e.DeviceNo == deviceNo && e.UserId == userId);

        }
        public async Task<IList<T>> GetDevicesByUserId(Guid userId, bool isReadOnly = true)
        {
            return await _unitOfWork.GetRepository<T>().Table(isReadOnly)
            .Where(x => x.UserId == userId).ToListAsync();
        }
        public async Task InsertDeviceAsync(T device)
        {
            if (device == null)
            {
                throw new Exception("Device information is not provided.");
            }
            var now = DateTime.UtcNow;
            device.CreatedAt = now;
            device.ModifiedAt = now;
            device.LastActivityAt = now;
            await _unitOfWork.GetRepository<T>().InsertAsync(device);
        }

        public async Task UpdateDeviceAsync(T device)
        {
            if (device == null)
            {
                throw new Exception("Device information is not provided.");
            }
            var now = DateTime.UtcNow;
            device.ModifiedAt = now;
            device.LastActivityAt = now;
            await _unitOfWork.GetRepository<T>().UpdateAsync(device);
        }

        public async Task DeleteDeviceAsync(T device)
        {
            if (device == null)
            {
                throw new Exception("Device information is not provided.");
            }

            await _unitOfWork.GetRepository<T>().DeleteAsync(device);
        }

        public async Task DeleteDeviceAsync(IList<T> devices)
        {
            if (devices == null || devices.Count <= 0)
            {
                throw new Exception("Device information is not provided.");
            }

            await _unitOfWork.GetRepository<T>().DeleteAsync(devices);
        }

        public async Task<T> GetDeviceByAccessTokenJti(string jti, bool isReadOnly = true)
        {
            return await _unitOfWork.GetRepository<T>()
                .Table(isReadOnly)
                .FirstOrDefaultAsync(e => e.AccessTokenJti == jti);
        }

        /// <summary>
        /// Register New Device with push notification
        /// Do perform save change on device domain after function done to save device Arn
        /// </summary>
        /// <param name="device"></param>
        /// <returns></returns>
        //private async Task RegisterPushNotification(T device)
        //{
        //    try
        //    {
        //        using var scope = _scopeFactory.CreateScope();
        //        var pushService = scope.ServiceProvider.GetRequiredService<IPushNotificationService>();
        //        // Not a must feature
        //        if (pushService == null)
        //        {
        //            _logger.LogError("Fail to get IPushNotificationService service");
        //            return;
        //        }
        //        var pushNotificationDevice = _mapper.Map<T, PushNotificationDevice<int>>(device);
        //        // Get single device endpoint 
        //        var registrationRes = await pushService.RegisterDevice(pushNotificationDevice);
        //        if (registrationRes != RegisterDeviceResult.Successful || string.IsNullOrEmpty(pushNotificationDevice.AwsDeviceEndpoint))
        //        {
        //            _logger.LogError($"RegisterPushNotification push notification failed. Error: {registrationRes} DeviceId: {device.Id}");
        //            return;
        //        }

        //        // Subscribe to All Topic and Device Topic (IosTopic or AndroidTopic) base on device type
        //        var subsciptionStandardTopicRes = await pushService.SubscribeStandardTopic(pushNotificationDevice);
        //        if (subsciptionStandardTopicRes != SubsciptionResult.Successful)
        //        {
        //            _logger.LogError($"RegisterPushNotification push notification failed. Error: {subsciptionStandardTopicRes} DeviceId: {device.Id}");
        //            return;
        //        }

        //        device.AwsDeviceEndpoint = pushNotificationDevice.AwsDeviceEndpoint; // User device endpoint
        //        device.AwsAppTopicEndpoint = pushNotificationDevice.AwsAppTopicEndpoint; // App Topic (All)
        //        device.AwsDeviceTopicEndpoint = pushNotificationDevice.AwsDeviceTopicEndpoint; // User device type Topic (Ios or Android)
        //    }
        //    catch (Exception ex)
        //    {
        //        _logger.LogError(ex, $"RegisterPushNotification push notification exception. DeviceId: {device.Id}");
        //        return;
        //    }
        //}

        //public async Task UnsubscribePushNotification(T device)
        //{
        //    try
        //    {
        //        if (ISREGISTERPUSHNOTIFICATION)
        //        {
        //            if (device.DeviceType == DeviceType.Android || device.DeviceType == DeviceType.IOS)
        //            {
        //                using var scope = _scopeFactory.CreateScope();
        //                var pushService = scope.ServiceProvider.GetRequiredService<IPushNotificationService>();
        //                // Not a must feature
        //                if (pushService == null)
        //                {
        //                    _logger.LogError("Fail to get IPushNotificationService service");
        //                    return;
        //                }
        //                var pushNotificationDevice = _mapper.Map<T, PushNotificationDevice<int>>(device);
        //                await pushService.AutoUnsubscribeAll(pushNotificationDevice);
        //            }
        //        }
        //    }
        //    catch (Exception ex)
        //    {
        //        _logger.LogError(ex, $"Unsubscribe push notification exception. DeviceId: {device.Id}");
        //        return;
        //    }
        //}
    }
}
