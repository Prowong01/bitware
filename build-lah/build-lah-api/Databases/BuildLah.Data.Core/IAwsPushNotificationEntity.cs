using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Data.Core
{
    public interface IAwsPushNotificationEntity
    {
        public bool IsIosSandBox { get; set; }
        /// <summary>
        /// Aws device endpoint use to send pn to the device.
        /// The endpoint is needed when unsubscribe
        /// </summary>
        public string AwsDeviceEndpoint { get; set; }
        /// <summary>
        /// The endpoint is needed when unsubscribe
        /// </summary>
        public string AwsAppTopicEndpoint { get; set; }
        /// <summary>
        /// The endpoint is needed when unsubscribe
        /// </summary>
        public string AwsDeviceTopicEndpoint { get; set; }
    }
}
