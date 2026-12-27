use std::io::{self, BufRead};

enum ParseError {
    MissingSeparator,
    MissingLabel,
    InvalidBudget,
}

fn budget_record(record: &str) -> Result<(&str, u16), ParseError> {
    let (label, budget) = record.split_once('=').ok_or(ParseError::MissingSeparator)?;
    let label = label.trim();
    if label.is_empty() {
        return Err(ParseError::MissingLabel);
    }
    let budget = budget.trim();
    if !(1..=5).contains(&budget.len()) || !budget.bytes().all(|byte| byte.is_ascii_digit()) {
        return Err(ParseError::InvalidBudget);
    }
    let budget: u16 = budget.parse().map_err(|_| ParseError::InvalidBudget)?;
    if budget > 10000 {
        return Err(ParseError::InvalidBudget);
    }
    Ok((label, budget))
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
