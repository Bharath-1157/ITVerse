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
    const auto separator = input.find('/');
    if (separator == std::string_view::npos || separator == 0) {
        return std::nullopt;
    }

    const auto transport_name = input.substr(separator + 1);
    Transport transport;
    if (transport_name == "tcp") {
        transport = Transport::tcp;
    } else if (transport_name == "udp") {
        transport = Transport::udp;
    } else {
        return std::nullopt;
    }

    unsigned long value = 0;
    const char *const end = input.data() + separator;
    const auto parsed = std::from_chars(input.data(), end, value);
    if (parsed.ec != std::errc{} || parsed.ptr != end ||
        value == 0 || value > 65535) {
        return std::nullopt;
    }
    return ServicePort{value, transport};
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
