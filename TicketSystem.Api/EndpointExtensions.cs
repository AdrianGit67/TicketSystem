using MediatR;
using TicketSystem.Application;
using TicketSystem.Application.Halls;
using TicketSystem.Application.Movies;
using TicketSystem.Application.Showtimes;
using TicketSystem.Application.Tickets;
using TicketSystem.Infrastructure.Models;
using System.Security.Claims;

namespace TicketSystem.Api
{
    public static class EndpointExtensions
    {
        public static IResult ResultCheck<T>(Result<T> result)
        {
            if (!result.Success)
            {
                return Results.BadRequest(result);
            }
            return Results.Ok(result);
        }

        public static WebApplication MapMovieEndpoints(this WebApplication app)
        {
            app.MapGet("/movies", async (ISender sender) =>
            {
                var result = await sender.Send(new GetAllMoviesQuery());
                return ResultCheck(result);
            });
            app.MapPost("/movies", async (AddMovieCommand command, ISender sender) =>
            {
                var result = await sender.Send(command);
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            app.MapGet("/movies/{movieId:guid}", async (ISender sender, Guid movieId) =>
            {
                var result = await sender.Send(new GetMovieByIdQuery(movieId));
                return ResultCheck(result);
            });
            app.MapPut("/movies/{movieId:guid}", async (ISender sender, Guid movieId, MovieDTO movie) =>
            {
                var result = await sender.Send(new UpdateMovieCommand(movie.Id = movieId, movie.Title, movie.DurationMinutes, movie.AgeRestriction, movie.PosterUrl, movie.Description));
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            app.MapDelete("/movies/{movieId:guid}", async (ISender sender, Guid movieId) =>
            {
                var result = await sender.Send(new DeleteMovieCommand(movieId));
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            return app;
        }
        public static WebApplication MapHallsEndpoints(this WebApplication app)
        {
            app.MapPost("/halls", async (AddHallCommand command, ISender sender) =>
            {
                var result = await sender.Send(command);
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            app.MapGet("/halls", async (ISender sender) =>
            {
                var result = await sender.Send(new GetAllHallsQuery());
                return ResultCheck(result);
            });
            app.MapDelete("/halls/{hallId:guid}", async (ISender sender, Guid hallId) =>
            {
                var result = await sender.Send(new DeleteHallCommand(hallId));
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            return app;

        }
        public static WebApplication MapShowtimeEndpoints(this WebApplication app)
        {
            app.MapPost("/showtimes", async (AddShowtimeCommand command, ISender sender) =>
            {
                var result = await sender.Send(command);
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            app.MapGet("/movies/{movieId:guid}/showtimes", async (ISender sender, Guid movieId) =>
            {
                var result = await sender.Send(new GetShowtimeByMovieIdQuery(movieId));
                return ResultCheck(result);
            });
            app.MapDelete("/showtimes/{showtimeId:guid}", async (ISender sender, Guid showtimeId) =>
            {
                var result = await sender.Send(new DeleteShowtimeCommand(showtimeId));
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            app.MapGet("/showtimes", async (ISender sender, DateOnly? date = null) =>
            {
                var result = await sender.Send(new GetShowtimesByDateQuery(date));
                return ResultCheck(result);
            });
            app.MapGet("/showtimes/{showtimeId:guid}/seats", async (ISender sender, Guid showtimeId) =>
            {
                var result = await sender.Send(new GetSeatsByShowtimeIdQuery(showtimeId));
                return ResultCheck(result);
            });
            app.MapPost("/showtimes/{showtimeId:guid}/tickets", async (ISender sender, Guid showtimeId, ReserveSeatsRequest request, ClaimsPrincipal user) =>
            {
                var userId = user.FindFirst("sub")!.Value;
                var command = new ReserveSeatsCommand(showtimeId, userId, request.SeatsToReserve);
                var result = await sender.Send(command);
                return ResultCheck(result);
            }).RequireAuthorization("Client");
            app.MapPut("/showtimes/{showtimeId:guid}", async (ISender sender, Guid showtimeId, ShowtimeDTO showtime) =>
            {
                var command = new UpdateShowtimeCommand(showtime.MovieId, showtime.HallId, showtime.StartTime, showtime.TicketPrice, showtimeId);
                var result = await sender.Send(command);
                return ResultCheck(result);
            }).RequireAuthorization("Admin");
            return app;
        }
        public static WebApplication MapTicketEndpoints(this WebApplication app)
        {
            app.MapGet("/users/me/tickets", async (ISender sender, ClaimsPrincipal user) =>
            {
                var userId = user.FindFirst("sub")!.Value;
                var result = await sender.Send(new GetTicketsByUserIdQuery(userId));
                return ResultCheck(result);
            }).RequireAuthorization("Client");
            app.MapDelete("/tickets/{ticketId:guid}", async (ISender sender, Guid ticketId, ClaimsPrincipal user) =>
            {
                var userId = user.FindFirst("sub")!.Value;
                var result = await sender.Send(new CancelTicketCommand(ticketId, userId));
                return ResultCheck(result);
            }).RequireAuthorization("Client");
            return app;
        }
    }
}
