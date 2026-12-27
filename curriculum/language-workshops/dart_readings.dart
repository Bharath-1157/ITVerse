({int? value, String status}) read(String token) {
  final number = int.tryParse(token, radix: 10);
  if (number == null) {
    return (value: null, status: 'missing integer');
  }
  if (number < 0) {
    return (value: number, status: 'outside range');
  }
  return (value: number, status: 'accepted');
}

void main(List<String> args) {
  final tokens = args.isEmpty ? ['0', 'words', '-1'] : args;
  for (final token in tokens) {
    final result = read(token);
    final value = result.value?.toString() ?? 'none';
    print('$token: ${result.status} ($value)');
  }
}
