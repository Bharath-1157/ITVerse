# Verify the recorded networking observations

With Python 3 and TShark on your PATH, run this command from the repository root.

```sh
python3 networking-labs/curriculum-evidence/verify.py
```

The verifier reads the seven published capture files and checks the expected frame numbers, filter conditions, protocol fields, and recorded wire lengths in [observations.json](observations.json). It exits with an error if an observation differs. It requires no administrator access or live network.

To investigate a result, open the corresponding capture in Wireshark and paste the observation's display filter. Compare the listed fields in the packet details. Recorded capture lengths are the bytes stored by the capture and can omit physical framing elements such as the Ethernet FCS. Live labs have separate instructions in their own directories. Curriculum exercises labeled as local models or synthetic fixtures can be run with their provided Python examples.
