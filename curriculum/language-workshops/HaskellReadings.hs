import System.Environment (getArgs)
import Text.Read (readMaybe)

checked :: String -> Either String Integer
checked token =
  case readMaybe token of
    Nothing -> Left "missing integer"
    Just value
      | value < 0 || value > 100 -> Left "outside range"
      | otherwise -> Right value

render :: String -> String
render token = token ++ ": " ++
  case checked token of
    Left reason -> reason
    Right value -> "accepted (" ++ show value ++ ")"

main :: IO ()
main = do
  arguments <- getArgs
  let tokens = if null arguments then ["0", "words", "101"] else arguments
  mapM_ (putStrLn . render) tokens
