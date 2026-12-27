use std::collections::BTreeMap;
use std::io::{self, Read};

const LIMIT: usize = 4096;
const MAX_STOCK: u16 = 1000;

enum Adjustment<'a> {
    Receive(&'a str, u16),
    Ship(&'a str, u16),
}

fn parse(row: &str) -> Result<Adjustment<'_>, &'static str> {
    let mut fields = row.split('|');
    let command = fields.next().ok_or("invalid record")?;
    let item = fields.next().ok_or("invalid record")?;
    let raw = fields.next().ok_or("invalid record")?;
    if fields.next().is_some()
        || !(1..=4).contains(&raw.len())
        || !raw.bytes().all(|byte| byte.is_ascii_digit())
    {
        return Err("invalid record");
    }
    if !(1..=12).contains(&item.len()) || !item.bytes().all(|byte| byte.is_ascii_uppercase()) {
        return Err("invalid item");
    }
    let qty: u16 = raw.parse().map_err(|_| "invalid record")?;
    if !(1..=MAX_STOCK).contains(&qty) {
        return Err("invalid record");
    }
    match command {
        "receive" => Ok(Adjustment::Receive(item, qty)),
        "ship" => Ok(Adjustment::Ship(item, qty)),
        _ => Err("invalid record"),
    }
}

fn apply<'a>(
    stock: &mut BTreeMap<&'a str, u16>,
    entry: Adjustment<'a>,
) -> Result<(), &'static str> {
    let (item, balance) = match entry {
        Adjustment::Receive(item, qty) => {
            let prior = stock.get(item).copied().unwrap_or(0);
            let next = prior
                .checked_add(qty)
                .filter(|balance| *balance <= MAX_STOCK)
                .ok_or("capacity exceeded")?;
            (item, next)
        }
        Adjustment::Ship(item, qty) => {
            let next = stock
                .get(item)
                .and_then(|prior| prior.checked_sub(qty))
                .ok_or("insufficient stock")?;
            (item, next)
        }
    };
    stock.insert(item, balance);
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
