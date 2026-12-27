#include <algorithm>
#include <iostream>
#include <optional>
#include <sstream>
#include <string>
#include <unordered_set>
#include <utility>
#include <vector>

enum class Priority { low, medium, high };

struct Ticket {
    std::string id;
    Priority priority;
};

static bool valid_id(const std::string& id)
{
    const std::string letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const std::string characters = letters + "0123456789-";
    return !id.empty() && id.size() <= 12 &&
           letters.find(id.front()) != std::string::npos &&
           id.find_first_not_of(characters) == std::string::npos;
}

static std::optional<Ticket> parse_ticket(const std::string& line)
{
    std::istringstream row(line);
    std::string id;
    std::string priority;
    std::string extra;
    if (!(row >> id >> priority) || (row >> extra) || !valid_id(id)) {
        return std::nullopt;
    }

    if (priority == "high") return Ticket{std::move(id), Priority::high};
    if (priority == "medium") return Ticket{std::move(id), Priority::medium};
    if (priority == "low") return Ticket{std::move(id), Priority::low};
    return std::nullopt;
}

class DispatchBoard {
public:
    bool push(Ticket ticket)
    {
        if (!ids.insert(ticket.id).second) {
            return false;
        }
        tickets.push_back(std::move(ticket));
        return true;
    }

    void print(std::ostream& output)
    {
        if (tickets.empty()) {
            output << "empty\n";
            return;
        }
        std::stable_sort(tickets.begin(), tickets.end(),
                         [](const Ticket& left, const Ticket& right) {
                             return left.priority > right.priority;
                         });
        for (const auto& ticket : tickets) {
            output << ticket.id << '\n';
        }
    }

private:
    std::unordered_set<std::string> ids;
    std::vector<Ticket> tickets;
};

int main()
{
    DispatchBoard board;
    std::string line;
    std::size_t number = 0;

    while (std::getline(std::cin, line)) {
        ++number;
        auto ticket = parse_ticket(line);
        if (!ticket || !board.push(std::move(*ticket))) {
            std::cerr << "invalid ticket at line " << number << '\n';
            return 1;
        }
    }
    if (!std::cin.eof() || std::cin.bad()) {
        std::cerr << "input error\n";
        return 1;
    }
    board.print(std::cout);
}
