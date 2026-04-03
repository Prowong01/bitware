using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Attachment.Models
{
    public enum AttachmentModule
    {
        Inventory = 1,
        Lead = 2,
        Payment = 3,
        Project = 4,
        ThirdParty = 5,
    }

    public enum AttachmentSubModule
    {
        VendorSupplier = 1,
        Client = 2,
        Item = 3,
        Activity = 4,
        Catalogue = 5,
        ClientPayment = 6,
        VendorPayment = 7,
        ClientInvoice = 8,
        VendorInvoice = 9,
        ProjectDrawing = 10,
        ProjectMaterialsAndFinishes = 11,
        ProjectFittingsAndLoseFurniture = 12,
        ProjectDocument = 13,
        ProjectSiteUpdateFile = 14
    }

    public enum ContentCategoryType
    {
        Photos = 1,
        Documents = 2
    }
}
