using MediatR;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Moq;
using System;
using System.Collections.Generic;
using System.Text;

namespace TicketSystem.Api.Tests
{
    public class SenderMock 
    {
        public SenderMock(WebApplicationFactory<Program> _factory, Mock<ISender> senderMock)
        {
            _factory.WithWebHostBuilder(builder =>
            {
                builder.ConfigureTestServices(services =>
                {
                    services.AddSingleton(senderMock.Object);
                });
            });
        }
        //public static WebApplicationFactory<Program> ConfigureSenderMock(WebApplicationFactory<Program> _factory, Mock<ISender> senderMock)
        //{
        //    _factory.WithWebHostBuilder(builder =>
        //    {
        //        builder.ConfigureTestServices(services =>
        //        {
        //            services.AddSingleton(senderMock.Object);
        //        });
        //    });
        //    return _factory;
        //}
    }
}
