using BuildLah.Inventory.Models;

public class CreateItemRequest
{
    public string Name { get; set; }
    public string Description { get; set; }
    public string Unit { get; set; }
    public decimal PricePerUnit { get; set; }
    public bool RateChangeable { get; set; }
    public bool? Tax { get; set; }
    public bool? ComplimentaryGift { get; set; }
}
