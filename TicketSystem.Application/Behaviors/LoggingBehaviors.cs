using MediatR;
using Microsoft.Extensions.Logging;
using System.Diagnostics;

namespace TicketSystem.Application.Behaviors
{
    // Ten interfejs sprawia, że kod odpali się automatycznie dla każdego Requestu
    public class LoggingBehavior<TRequest, TResponse> : IPipelineBehavior<TRequest, TResponse>
        where TRequest : notnull
    {
        private readonly ILogger<LoggingBehavior<TRequest, TResponse>> _logger;

        public LoggingBehavior(ILogger<LoggingBehavior<TRequest, TResponse>> logger)
        {
            _logger = logger;
        }

        public async Task<TResponse> Handle(TRequest request, RequestHandlerDelegate<TResponse> next, CancellationToken cancellationToken)
        {
            var requestName = typeof(TRequest).Name;

            // 1. Logowanie wejścia
            _logger.LogInformation("[START] Przetwarzanie żądania {RequestName}", requestName);
            var timer = Stopwatch.StartNew();

            // 2. Przekazanie sterowania do Twojego właściwego Handlera (np. ReserveSeatsCommandHandler)
            var response = await next();

            // 3. Logowanie wyjścia i czasu wykonania
            timer.Stop();
            _logger.LogInformation("[KONIEC] Żądanie {RequestName} wykonane w {ElapsedMilliseconds} ms", requestName, timer.ElapsedMilliseconds);

            return response;
        }
    }
}