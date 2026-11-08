using DbUp;
using Microsoft.Extensions.Configuration;

var configuration = new ConfigurationBuilder()
    .SetBasePath(Directory.GetCurrentDirectory())
    .AddJsonFile("appsettings.json", optional: false, reloadOnChange: true)
    .AddEnvironmentVariables()
    .Build();

string? connectionString = configuration.GetConnectionString("DefaultConnection");

EnsureDatabase.For.PostgresqlDatabase(connectionString);

var upgrader = DeployChanges.To.PostgresqlDatabase(connectionString).WithScriptsEmbeddedInAssembly(System.Reflection.Assembly.GetExecutingAssembly()).LogToConsole().Build();

var result = upgrader.PerformUpgrade();

if (!result.Successful)
{
    Console.ForegroundColor = ConsoleColor.Red;
    Console.WriteLine("Wystąpił błąd podczas migracji:");
    Console.WriteLine(result.Error);
    Console.ResetColor();
    Console.ReadLine();
    return -1;
}
Console.ForegroundColor = ConsoleColor.Green;
Console.WriteLine("Sukces! Baza danych jest zaktualizowana i gotowa do pracy.");
Console.ResetColor();
return 0;
