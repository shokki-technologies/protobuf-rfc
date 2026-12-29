# Decisions: the firmware manifest

What was decided for `protobuf/rfc9124/manifest/v1`, and why. Split from
[`decisions.md`](decisions.md), which is near rule 2's cap.

## What the package is

[RFC 9124](https://www.rfc-editor.org/rfc/rfc9124.html) says what the manifest
of a firmware update has to express. It is Informational and defines no
encoding: it is an information model, which is what a schema is made from. It
passes rule 4's test because a manifest has identity (others depend on it by
its digest) and behaviour (it is signed, ordered, expired and refused).
[RFC 9019](https://www.rfc-editor.org/rfc/rfc9019.html), the architecture, is
cited and has no directory.

**These bytes are not a SUIT manifest.** The format that SUIT tools read is
CBOR, specified in
[draft-ietf-suit-manifest](https://datatracker.ietf.org/doc/draft-ietf-suit-manifest/).
On 2026-12-29 that was revision 38, in the RFC Editor's queue and not an RFC.
Rule 14 reads "published" literally, so it gets no directory and no codec.
**Trigger: when it has a number**, decide whether to write a codec. The model
here is the same RFC's, but the draft encodes sequences of commands, so do not
assume a lossless mapping.

## The signature covers bytes

`ManifestEnvelope.manifest` is `bytes`, with the signatures beside it. Protobuf
has [no canonical encoding](https://protobuf.dev/programming-guides/serialization-not-canonical/),
so signing a message and expecting others to rebuild the same bytes does not
work. Two consequences:

- `SignedManifest.manifest` is a parsed copy for filtering and reading. It is
  OUTPUT_ONLY and its comment says never to install from it.
- The signature input is the byte string alone, with no prefix that says "this
  is a manifest". So a key that signs manifests must sign nothing else.

## No cryptography of our own

Algorithms are numbers from the
[IANA COSE registry](https://www.iana.org/assignments/cose/cose.xhtml#algorithms),
because it has signatures, MACs, hashes and ciphers in one list. Compression
names come from the HTTP content coding registry.

- **A signature is raw, not a COSE_Sign1.** A small device that already checks
  ECDSA or Ed25519 over a byte string needs no CBOR parser. The cost: the
  algorithm number is outside the signed bytes, so a device takes the algorithm
  from the key it trusts and never from the envelope.
- **An encryption wrapper is a COSE message, carried whole.** Key wrapping has
  recipients, nonces and key agreement; modelling those again would be
  designing a format.

## A service, and an Update that always refuses

A manifest is published, read, listed and withdrawn on its own, which is route
3 in [`adding-data.md`](adding-data.md), so `SignedManifest` is a resource.

It is immutable. Rule 8 still asks for all five methods and says how a
read-only resource meets it: `UpdateSignedManifest` is declared and refuses. A
correction is a new manifest with a higher sequence number. Adding a second
party's signature is a new resource too; the alternative, an update that may
only append signatures, waits for someone who needs it (rule 13).

Delete withdraws and does not revoke. The method comment says so, because an
operator could easily believe otherwise.

A publish without a signature is refused, although RFC 9124 section 3.15 lets a
dependency go unsigned. The same section recommends signing those as well.

## Fields that RFC 9124 does not have

| Field | Why it is there |
|---|---|
| `Manifest.device_ids` | RFC 9019 section 6 lists a Device ID condition; 9124 stops at the class. A release for one unit needs it |
| `Payload.version` | section 3.6 compares with the *installed* version, and no element says which version a payload installs |
| `Component` as a group | section 3.13 wants equivalent payloads to choose from, and needs somewhere to list them |

Each comment says that the field is ours. Three behaviours are ours as well and
are marked the same way: how versions compare, the order in which an alias is
tried, and that a device refuses an instruction it does not know.

## Smaller choices

- **RECOMMENDED** has no `field_behavior` value. Those fields are OPTIONAL and
  the comment gives the RFC's word.
- **Vendor and class ids are 16 bytes, fixed.** Section 3.4 prefers fixed-size
  binary and advises against text. An integer id, which section 3.3 also allows,
  does not fit; hash it into a UUID.
- **SHA-1 and SHA-256/64 are refused** as digests. The registry marks both
  "Filter Only".
- **Integers are signed** (AIP-141), so an address above 2^63 - 1 cannot be
  written.
- **The manifest carries no integrated payload.** Section 3.24 allows it inside
  or beside; beside keeps the signed part small.
- **Not built: encrypted manifests**
  ([section 4.3.14](https://www.rfc-editor.org/rfc/rfc9124.html#section-4.3.14)).
  The RFC accepts transport security for this, and that is outside a schema.
- **Not built: access control lists**
  ([section 4.3.13](https://www.rfc-editor.org/rfc/rfc9124.html#section-4.3.13)).
  The RFC places them on the device, not in the manifest.
