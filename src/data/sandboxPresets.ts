export interface SandboxPreset {
  id: string;
  label: string;
  title: string;
  description: string;
  hint: string;
  defaultTestMode?: boolean;
  code: string;
}

export const SANDBOX_PRESETS: SandboxPreset[] = [
  {
    id: 'hello-variables',
    label: '01 · Variables & mut',
    title: 'Hello Rust & Changeable Readings',
    description:
      'Try editing the pin number or changing "let mut reading" to see why Rust locks variables by default.',
    hint: 'Remove "mut" on line 3 and click Run Code to see Rust’s friendly immutability error message.',
    code: `fn main() {
    let sensor_pin: u8 = 4;
    let mut reading: u16 = 1020;

    println!("Pin {sensor_pin} initial reading: {reading} mV");

    reading += 305;
    println!("Pin {sensor_pin} updated reading: {reading} mV");
}`,
  },
  {
    id: 'functions-math',
    label: '02 · Functions',
    title: 'Write & Test a Conversion Function',
    description:
      'Practice passing parameters into a function and returning a decimal result without a semicolon on the final line.',
    hint: 'Try writing your own helper function, like "to_millivolts(volts: f32) -> u16", and call it inside main().',
    code: `fn adc_to_volts(raw: u16) -> f32 {
    (raw as f32 / 4095.0) * 3.3
}

fn celsius_to_fahrenheit(c: f32) -> f32 {
    (c * 1.8) + 32.0
}

fn main() {
    let sample = 2048;
    let volts = adc_to_volts(sample);
    let temp_f = celsius_to_fahrenheit(25.0);

    println!("ADC {sample} -> {volts:.2} V");
    println!("25.0 C -> {temp_f:.1} F");
}`,
  },
  {
    id: 'borrowing-slices',
    label: '03 · Borrowing (&str)',
    title: 'Borrow Strings Without Moving Ownership',
    description:
      'See how passing "&sensor_name" lets a helper function read text while main() keeps owning it.',
    hint: 'Notice print_tag takes "&str", so it accepts both "&String" variables and plain string literals.',
    code: `fn print_tag(label: &str) {
    println!("Checking device: {label}");
}

fn append_status(label: &mut String, status: &str) {
    label.push_str(" [");
    label.push_str(status);
    label.push(']');
}

fn main() {
    let mut sensor = String::from("BMP280-Temp");
    print_tag(&sensor);

    append_status(&mut sensor, "OK");
    println!("After update: {sensor}");
}`,
  },
  {
    id: 'unit-tests',
    label: '04 · Functions + Tests',
    title: 'Test Your Own Function with #[test]',
    description:
      'Write a simple function and verify it automatically using assert_eq!. Click "Run Tests" to execute #[test] functions.',
    hint: 'Click "Run Tests" (next to Run Code) to see cargo-style test pass/fail results.',
    defaultTestMode: true,
    code: `fn clamp_voltage_mv(mv: u16) -> u16 {
    if mv > 3300 {
        3300
    } else {
        mv
    }
}

fn main() {
    println!("Clamped 4100 mV -> {} mV", clamp_voltage_mv(4100));
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn keeps_safe_voltage() {
        assert_eq!(clamp_voltage_mv(2500), 2500);
    }

    #[test]
    fn caps_overvoltage_at_3300() {
        assert_eq!(clamp_voltage_mv(4200), 3300);
    }
}`,
  },
  {
    id: 'enum-match',
    label: '05 · Enum & Match',
    title: 'Model Button & LED States Safely',
    description:
      'Represent clear device states with enum and handle every branch using match.',
    hint: 'Try adding a third variant like "Fault(u8)" to PinState and see how Rust reminds you to handle it in match!',
    code: `enum PinState {
    Low,
    High,
}

fn describe_pin(pin: u8, state: PinState) -> &'static str {
    match state {
        PinState::Low => {
            println!("Pin {pin}: LED OFF (0V)");
            "OFF"
        }
        PinState::High => {
            println!("Pin {pin}: LED ON (3.3V)");
            "ON"
        }
    }
}

fn main() {
    let status = describe_pin(13, PinState::High);
    println!("Summary state: {status}");
}`,
  },
  {
    id: 'option-result',
    label: '06 · Option & Result',
    title: 'Safe Parsing with Option & Result',
    description:
      'Test how Rust handles missing values (Some / None) and parse errors (Ok / Err) without crashing.',
    hint: 'Change one of the items in ["3300", "abc", "5900"] to test both valid and invalid inputs.',
    code: `fn parse_millivolts(text: &str) -> Result<u16, String> {
    let trimmed = text.trim();
    let mv: u16 = trimmed
        .parse()
        .map_err(|_| format!("'{trimmed}' is not a valid number"))?;

    if mv > 5000 {
        return Err(format!("{mv} mV is above the 5000 mV limit"));
    }
    Ok(mv)
}

fn main() {
    for raw in ["3300", "abc", "5900"] {
        match parse_millivolts(raw) {
            Ok(mv) => println!("Accepted: {mv} mV"),
            Err(err) => println!("Rejected: {err}"),
        }
    }
}`,
  },
];
