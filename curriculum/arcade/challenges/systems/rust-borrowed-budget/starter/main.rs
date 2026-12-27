use std::io::{self, BufRead};

// The finished parser constructs every variant.
#[allow(dead_code)]
enum ParseError {
    MissingSeparator,
    MissingLabel,
    InvalidBudget,
}

fn budget_record(record: &str) -> Result<(&str, u16), ParseError> {
    let (label, _) = record.split_once('=').ok_or(ParseError::MissingSeparator)?;
    // TODO: trim and validate both fields, then return the actual budget.
    Ok((label, 0))
}

fn main() -> io::Result<()> {
    for row in io::stdin().lock().lines() {
        match budget_record(&row?) {
            Ok((label, budget)) => println!("{label}|{budget}"),
            Err(ParseError::MissingSeparator) => println!("missing separator"),
            Err(ParseError::MissingLabel) => println!("missing label"),
            Err(ParseError::InvalidBudget) => println!("invalid budget"),
        }
    }
    Ok(())
}
