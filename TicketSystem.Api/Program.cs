using MediatR;
using NLog.Web;
using Npgsql;
using Scalar.AspNetCore;
using System.Data;
using TicketSystem.Api;
using TicketSystem.Application.Behaviors;
using TicketSystem.Infrastructure.Interfaces;
using TicketSystem.Infrastructure.Repositories;

var builder = WebApplication.CreateBuilder(args);
builder.Logging.ClearProviders();
builder.Host.UseNLog();
builder.Services.AddOpenApi();
//dodanie JWT bearer poźniej

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");
builder.Services.AddScoped<IDbConnection>(sp => new NpgsqlConnection(connectionString));
builder.Services.AddMediatR(cfg => cfg.RegisterServicesFromAssembly(typeof(TicketSystem.Application.ApplicationAssemblyMarker).Assembly));
builder.Services.AddTransient(typeof(IPipelineBehavior<,>), typeof(LoggingBehavior<,>));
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
app.MapTicketEndpoints();

app.Run();
