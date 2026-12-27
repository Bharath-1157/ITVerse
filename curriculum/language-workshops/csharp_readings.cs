using System.Globalization;

var tokens = args.Length == 0 ? new[] { "0", "words", "-1" } : args;

foreach (var token in tokens)
{
    int? reading = int.TryParse(token, NumberStyles.Integer, CultureInfo.InvariantCulture, out int number)
        ? number
        : null;
    var outcome = reading switch
    {
        null => "missing integer",
        < 0 => "outside range",
        _ => "accepted"
    };
    Console.WriteLine($"{token}: {outcome}");
}
