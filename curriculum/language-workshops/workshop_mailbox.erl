-module(workshop_mailbox).
-export([main/0]).

main() ->
    Tokens = case init:get_plain_arguments() of
        [] -> ["7", "words", "0"];
        Supplied -> Supplied
    end,
    lists:foreach(fun report/1, Tokens),
    halt().

report(Token) ->
    case string:to_integer(Token) of
        {Value, []} -> io:format("~s: doubled ~B~n", [Token, double(Value)]);
        _ -> io:format("~s: missing integer~n", [Token])
    end.

double(Value) ->
    Ref = make_ref(),
    Worker = spawn(fun worker/0),
    Worker ! {request, self(), Ref, Value},
    receive
        {response, Ref, Result} -> Result
    after 2000 ->
        erlang:error(worker_timed_out)
    end.

worker() ->
    receive
        {request, Caller, Ref, Value} ->
            Caller ! {response, Ref, Value * 2}
    end.
