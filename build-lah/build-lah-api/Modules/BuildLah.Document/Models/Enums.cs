namespace BuildLah.Document.Models
{
    public enum DocumentType
    {
        StatementOfAccount = 1,
        ClientInvoice = 2,
        VendorInvoice = 3,
        Quotation = 4,
        PaymentReceipt = 5,
        ProjectDashboard = 6,
        PortfolioDashboard = 7
    }

    public enum DocumentFormat
    {
        Pdf = 1
        // Future: Word = 2, Excel = 3
    }
}
