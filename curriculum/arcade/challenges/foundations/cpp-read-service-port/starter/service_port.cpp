#include <charconv>
#include <iostream>
#include <optional>
#include <string>
#include <string_view>
#include <system_error>

enum class Transport { tcp, udp };

struct ServicePort {
    unsigned long number;
    Transport transport;
};

static std::optional<ServicePort> service_port(std::string_view input)
{
    /* TODO: Split the token, validate the number and return a complete endpoint. */
    (void)input;
    return std::nullopt;
}

int main()
{
    std::string input;
    std::getline(std::cin, input);
    const auto port = service_port(input);
    if (port) {
        const char *name = port->transport == Transport::tcp ? "tcp" : "udp";
        std::cout << "port=" << port->number << " transport=" << name << '\n';
    } else {
        std::cout << "invalid\n";
    }
}
