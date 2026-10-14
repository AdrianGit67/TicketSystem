using Npgsql;
using Scalar.AspNetCore;
using System.Data;
using TicketSystem.Api;
using TicketSystem.Infrastructure.Interfaces;
using TicketSystem.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);
// dodanie nloga poźniej
builder.Services.AddOpenApi();
//dodanie JWT bearer poźniej

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddScoped<IDbConnection>(sp => new NpgsqlConnection(connectionString));
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(TicketSystem.Application.ApplicationAssemblyMarker).Assembly));
builder.Services.AddScoped<IMovieRepository, MovieRepository>();
builder.Services.AddScoped<IHallRepository, HallRepository>();
builder.Services.AddScoped<IShowtimeRepository, ShowtimeRepository>();
builder.Services.AddScoped<ITicketRepository, TicketRepository>();
var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
    app.MapScalarApiReference();
}
app.MapMovieEndpoints();
app.MapHallsEndpoints();
app.MapShowtimeEndpoints();

app.Run();
