using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace BuildLah.Project.Models
{
    public class AddQuotationTemplateModel
    {
        public string TemplateName { get; set; }
        public string PaymentTermId { get; set; }
        public string BankDetailsId { get; set; }
        public decimal TotalDiscountAmount { get; set; }
        public decimal TotalDiscountPercentage { get; set; }
        public decimal TotalAmount { get; set; }

        public List<QuotationRow> Rows { get; set; }
    }
}
