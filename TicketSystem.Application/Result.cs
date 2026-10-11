using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Application
{
    public class Result<T>
    {
        Result() { }
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public IEnumerable<string> Errors { get; set; } = Enumerable.Empty<string>();
        public T? Data { get; set; }
        public static Result<T> Ok(T data, string message = "") => new Result<T>
        {
            Success = true,
            Data = data,
            Message = message
        };
        public static Result<T> Fail(string message, params string[] errors) => new Result<T>
        {
            Success = false,
            Errors = errors.ToList(),
            Message = message
        };
    }
}
