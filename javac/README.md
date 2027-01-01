# The Java compiler of the site

These files compile and run Java in the reader's browser. Nothing is sent to a server. `java_run.js` uses them.

| File | What it is |
| --- | --- |
| `compiler.wasm.gz` | javac (OpenJDK) and the TeaVM compiler as WebAssembly |
| `runtime.js` | the small TeaVM runtime that starts a WebAssembly module (`compiler.wasm-runtime.js`) |
| `compile-classlib-teavm.bin` | the class definitions that javac compiles against |
| `runtime-classlib-teavm.bin` | TeaVM's class library, linked into each program |
| `lib.txt` | our own Java: `Scanner`, `StringJoiner`, `System.in` and the test kit of the DSA problems |

The first four come from https://github.com/konsoletyper/teavm-javac at commit `b89345ad7448692ca06fc5e77dfef96eccdbea88`,
built without changes by `.github/workflows/java-compiler.yml` (run it by hand under Actions). To update them, run that job with a newer
commit, download its zip, compress `compiler.wasm` with `gzip -9 -n` and replace the files. Then run `python3 tests/compiler_ui.py java`.

## Licences

- TeaVM and teavm-javac: Apache License 2.0, see `LICENSE-APACHE.txt`.
- javac and the class definitions from OpenJDK: GNU General Public License version 2 with the Classpath Exception, see
  `LICENSE-OPENJDK.txt`. Their source is in https://github.com/openjdk/jdk25u at `6c48f4ed707bf0b15f9b6098de30db8aae6fa40f`, as named in the
  build files of the commit above.

The programs that readers write are their own. The Classpath Exception covers them.
