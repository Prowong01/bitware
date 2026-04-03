using System;
using System.Collections.Generic;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.BaseDevice.Services
{
    public interface IBaseDeviceService<T> where T : Domains.BaseDevice
    {
        Task<bool> RegisterDevice(T device);
        Task<T> GetDeviceByDeviceNoAndUserId(string deviceNo, Guid userId, bool isReadOnly = true);
        Task<T> GetDeviceByDeviceNo(string deviceNo, bool isReadOnly = true);
        Task<IList<T>> GetDevicesByUserId(Guid userId, bool isReadOnly = true);
        Task<T> GetDeviceByAccessTokenJti(string jti, bool isReadOnly = true);
        Task InsertDeviceAsync(T device);
        Task UpdateDeviceAsync(T device);
        Task DeleteDeviceAsync(T device);
        Task DeleteDeviceAsync(IList<T> device);
        //Task UnsubscribePushNotification(T device);
    }
}
