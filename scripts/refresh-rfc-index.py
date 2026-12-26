"""Refresh metadata for the RFCs already selected by ITVerse editors."""

import argparse
import json
from pathlib import Path
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parent.parent
INDEX = ROOT / 'curriculum' / 'standards' / 'rfc-index.json'


def refresh(snapshot):
    xml = ET.parse(snapshot).getroot()
    if not xml.tag.endswith('}rfc-index'):
        raise ValueError('Expected the RFC Editor XML index')
    ns = {'r': xml.tag[1:].split('}', 1)[0]}
    records = {}
    for entry in xml.findall('r:rfc-entry', ns):
        identifier = entry.findtext('r:doc-id', namespaces=ns)
        if identifier and identifier.startswith('RFC'):
            records[int(identifier[3:])] = entry

    selected = json.loads(INDEX.read_text(encoding='utf-8'))
    for document in selected:
        number = document['number']
        if number not in records:
            raise ValueError(f'RFC {number} is missing from the RFC Editor snapshot')
        source = records[number]

        def text(field):
            value = source.findtext(field, namespaces=ns)
            if not value or not value.strip():
                raise ValueError(f'RFC {number} has no {field}')
            return value.strip()

        def related(relation):
            identifiers = source.findall(f'r:{relation}/r:doc-id', ns)
            return [int(value.text[3:]) for value in identifiers if value.text and value.text.startswith('RFC')]

        document['title'] = text('r:title')
        document['published'] = f"{text('r:date/r:month')} {text('r:date/r:year')}"
        document['status'] = text('r:current-status')
        document['obsoletedBy'] = related('obsoleted-by')
        document['updates'] = related('updates')
        document['updatedBy'] = related('updated-by')

    INDEX.write_text(json.dumps(selected, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('snapshot', type=Path, help='Official RFC Editor rfc-index.xml file')
    refresh(parser.parse_args().snapshot)
