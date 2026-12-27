use std::collections::BTreeMap;
use std::io::{self, Read};

const LIMIT: usize = 4096;

// The finished parser constructs both variants.
#[allow(dead_code)]
enum Adjustment<'a> {
    Receive(&'a str, u16),
    Ship(&'a str, u16),
}

fn parse(_row: &str) -> Result<Adjustment<'_>, &'static str> {
    // TODO: validate the command, SKU and quantity.
    Err("invalid record")
}

fn apply(
    _stock: &mut BTreeMap<&str, u16>,
    _entry: Adjustment<'_>,
) -> Result<(), &'static str> {
    // TODO: borrow keys safely and enforce the stock limit before changing any balance.
    Ok(())
}

fn fail(message: &str) -> ! {
    eprintln!("{message}");
    std::process::exit(2);
}

fn main() {
    let mut text = String::new();
    let mut reader = io::stdin().lock().take((LIMIT + 1) as u64);
    if reader.read_to_string(&mut text).is_err() || text.len() > LIMIT {
        fail("cannot read stock batch");
    }
    let mut stock = BTreeMap::new();
    for (index, row) in text.lines().enumerate() {
        if let Err(error) = parse(row).and_then(|entry| apply(&mut stock, entry)) {
            fail(&format!("{error} at line {}", index + 1));
        }
    }
    for (item, balance) in stock {
        println!("{item}|{balance}");
    }
}
