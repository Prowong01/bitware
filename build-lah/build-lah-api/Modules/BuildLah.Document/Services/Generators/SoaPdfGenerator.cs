using BuildLah.Document.Models;
using BuildLah.Project.Dtos;
using BuildLah.Project.Models;
using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using System.Linq;

namespace BuildLah.Document.Services.Generators
{
    public class SoaPdfGenerator : IPdfGenerator<StatementOfAccountResponse>
    {
        public Models.DocumentType DocumentType => Models.DocumentType.StatementOfAccount;

        public byte[] Generate(StatementOfAccountResponse soa)
        {
            QuestPDF.Settings.License = LicenseType.Community;

            var document = QuestPDF.Fluent.Document.Create(container =>
            {
                container.Page(page =>
                {
                    page.Size(PageSizes.A4);
                    page.Margin(40);
                    page.PageColor(Colors.White);

                    page.Header().Element(header => ComposeHeader(header, soa));
                    page.Content().Element(content => ComposeContent(content, soa));
                    page.Footer().Element(ComposeFooter);
                });
            });

            return document.GeneratePdf();
        }

        private void ComposeHeader(IContainer container, StatementOfAccountResponse soa)
        {
            container.Column(column =>
            {
                // Title
                column.Item().Text("STATEMENT OF ACCOUNT")
                    .FontSize(16).Bold().AlignCenter();

                column.Item().PaddingTop(10);

                // Client and Document Info in 2 columns
                column.Item().Row(row =>
                {
                    // Left: Client Info
                    row.RelativeItem().DefaultTextStyle(x => x.FontSize(10)).Column(left =>
                    {
                        left.Item().Text(t => { t.Span("CLIENT: "); t.Span(soa.ClientName ?? "N/A"); });
                        left.Item().Text(t => { t.Span("CONTACT: "); t.Span(soa.ClientContact ?? "N/A"); });
                        left.Item().Text(t => { t.Span("ADDRESS: "); t.Span(soa.ClientAddress ?? "N/A"); });
                    });

                    // Right: Document Info
                    row.RelativeItem().DefaultTextStyle(x => x.FontSize(10)).Column(right =>
                    {
                        right.Item().AlignRight().Text(t => { t.Span("DATE: "); t.Span(soa.GeneratedAt.ToString("dd-MMM-yy")); });
                        right.Item().AlignRight().Text(t => { t.Span("QUOTATION: "); t.Span(soa.DocumentNumber ?? "N/A"); });
                        right.Item().AlignRight().Text(t => { t.Span("CONSULTANT: "); t.Span(soa.ConsultantName ?? "N/A"); });
                    });
                });
            });
        }

        private void ComposeContent(IContainer container, StatementOfAccountResponse soa)
        {
            container.PaddingTop(20).Column(column =>
            {
                // Contract Value Table
                column.Item().Table(table =>
                {
                    table.ColumnsDefinition(columns =>
                    {
                        columns.ConstantColumn(30);   // NO
                        columns.RelativeColumn(3);    // ITEMS
                        columns.ConstantColumn(60);   // UNIT
                        columns.ConstantColumn(40);   // QTY
                        columns.ConstantColumn(80);   // RATE
                        columns.ConstantColumn(100);  // AMOUNT
                    });

                    // Header Row
                    table.Header(header =>
                    {
                        header.Cell().Element(CellStyle).Text("NO").FontSize(9).Bold();
                        header.Cell().Element(CellStyle).Text("ITEMS").FontSize(9).Bold();
                        header.Cell().Element(CellStyle).Text("UNIT").FontSize(9).Bold();
                        header.Cell().Element(CellStyle).Text("QTY").FontSize(9).Bold();
                        header.Cell().Element(CellStyle).Text("RATE").FontSize(9).Bold();
                        header.Cell().Element(CellStyle).Text("AMOUNT").FontSize(9).Bold().AlignRight();
                    });

                    // Row 1: Contract Value
                    table.Cell().Element(CellStyle).Text("1").FontSize(9);
                    table.Cell().Element(CellStyle).Text($"CONTRACT VALUE AS PER - {soa.QuotationNumber ?? soa.ProjectCode}").FontSize(9);
                    table.Cell().Element(CellStyle).Text("-").FontSize(9);
                    table.Cell().Element(CellStyle).Text("").FontSize(9);
                    table.Cell().Element(CellStyle).Text("").FontSize(9);
                    table.Cell().Element(CellStyle).Text($"{soa.SignedContractValue:N2}").FontSize(9).AlignRight();

                    // Variation Orders
                    int rowNum = 2;
                    foreach (var vo in soa.VariationOrders.OrderBy(v => v.Code))
                    {
                        table.Cell().Element(CellStyle).Text(rowNum.ToString()).FontSize(9);
                        table.Cell().Element(CellStyle).Text($"VARIATION ORDER AS PER - {vo.Code}").FontSize(9);
                        table.Cell().Element(CellStyle).Text("-").FontSize(9);
                        table.Cell().Element(CellStyle).Text("").FontSize(9);
                        table.Cell().Element(CellStyle).Text("").FontSize(9);
                        table.Cell().Element(CellStyle).Text($"{vo.Amount:N2}").FontSize(9).AlignRight();
                        rowNum++;
                    }

                    // Grand Total
                    table.Cell().Element(CellStyle).Text("").FontSize(9);
                    table.Cell().Element(CellStyle).Text("GRAND TOTAL").FontSize(9).Bold();
                    table.Cell().Element(CellStyle).Text("").FontSize(9);
                    table.Cell().Element(CellStyle).Text("100%").FontSize(9).Bold();
                    table.Cell().Element(CellStyle).Text("").FontSize(9);
                    table.Cell().Element(CellStyle).Text($"{soa.TotalContractValue:N2}").FontSize(9).Bold().AlignRight();

                    // Payment Stages
                    foreach (var stage in soa.PaymentStages.OrderBy(s => s.StageNumber))
                    {
                        var statusText = stage.Status == PaymentStageStatus.Paid
                            ? $"{GetOrdinal(stage.StageNumber)} PAYMENT MADE {stage.PaidDate?.ToString("dd MMM yyyy")?.ToUpper()}"
                            : stage.Status == PaymentStageStatus.Due
                            ? $"{GetOrdinal(stage.StageNumber)} PAYMENT DUE"
                            : "PAYMENT NOT DUE";

                        table.Cell().Element(CellStyle).Text("").FontSize(9);
                        table.Cell().Element(CellStyle).Text(statusText).FontSize(9).Bold();
                        table.Cell().Element(CellStyle).Text("").FontSize(9);
                        table.Cell().Element(CellStyle).Text($"{stage.Percentage:N0}%").FontSize(9).Bold();
                        table.Cell().Element(CellStyle).Text("").FontSize(9);
                        table.Cell().Element(CellStyle).Text($"{stage.Amount:N2}").FontSize(9).Bold().AlignRight();
                    }
                });

                // Payment Terms Section
                column.Item().PaddingTop(20).Text("PAYMENT TERMS").FontSize(11).Bold();
                column.Item().PaddingTop(5).Table(termsTable =>
                {
                    termsTable.ColumnsDefinition(cols =>
                    {
                        cols.ConstantColumn(50);
                        cols.RelativeColumn();
                    });

                    termsTable.Header(h =>
                    {
                        h.Cell().Element(CellStyle).Background(Colors.Grey.Lighten3).Text("%").FontSize(9).Bold();
                        h.Cell().Element(CellStyle).Background(Colors.Grey.Lighten3).Text("PROGRESS STAGE").FontSize(9).Bold();
                    });

                    foreach (var stage in soa.PaymentStages.OrderBy(s => s.StageNumber))
                    {
                        termsTable.Cell().Element(CellStyle).Text($"{stage.Percentage:N0}%").FontSize(9);
                        termsTable.Cell().Element(CellStyle).Text(stage.StageName ?? "").FontSize(9);
                    }
                });
            });
        }

        private void ComposeFooter(IContainer container)
        {
            container.AlignCenter().DefaultTextStyle(x => x.FontSize(9)).Text(text =>
            {
                text.Span("Page ");
                text.CurrentPageNumber();
                text.Span(" of ");
                text.TotalPages();
            });
        }

        private static IContainer CellStyle(IContainer container)
        {
            return container.Border(1).BorderColor(Colors.Grey.Lighten2).Padding(5);
        }

        private static string GetOrdinal(int num)
        {
            if (num <= 0) return num.ToString();
            return (num % 100) switch
            {
                11 or 12 or 13 => $"{num}TH",
                _ => (num % 10) switch
                {
                    1 => $"{num}ST",
                    2 => $"{num}ND",
                    3 => $"{num}RD",
                    _ => $"{num}TH"
                }
            };
        }
    }
}
