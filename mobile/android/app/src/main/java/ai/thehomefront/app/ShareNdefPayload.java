package ai.thehomefront.app;

import java.nio.charset.StandardCharsets;

/** Current share URL for the NFC Type 4 tag. Empty means the phone does not offer a link. */
public final class ShareNdefPayload {
    private static volatile String url = "";

    private ShareNdefPayload() {}

    public static void setUrl(String value) {
        url = value == null ? "" : value;
    }

    public static String getUrl() {
        return url;
    }

    /** NDEF file bytes: 2-byte length, then one short URI record. */
    public static byte[] ndefFile() {
        String current = url;
        if (current.isEmpty()) return new byte[] {0x00, 0x00};
        byte prefix = 0x00;
        String rest = current;
        if (current.startsWith("https://")) {
            prefix = 0x04;
            rest = current.substring("https://".length());
        }
        byte[] body = rest.getBytes(StandardCharsets.UTF_8);
        int payloadLen = 1 + body.length;
        byte[] record = new byte[4 + payloadLen];
        record[0] = (byte) 0xD1;
        record[1] = 0x01;
        record[2] = (byte) payloadLen;
        record[3] = 0x55;
        record[4] = prefix;
        System.arraycopy(body, 0, record, 5, body.length);
        byte[] file = new byte[2 + record.length];
        file[0] = (byte) ((record.length >> 8) & 0xFF);
        file[1] = (byte) (record.length & 0xFF);
        System.arraycopy(record, 0, file, 2, record.length);
        return file;
    }

    public static byte[] capabilityContainer() {
        return new byte[] {
            0x00, 0x0F,
            0x20,
            0x00, (byte) 0xF6,
            0x00, (byte) 0xF6,
            0x04, 0x06,
            (byte) 0xE1, 0x04,
            0x00, (byte) 0xFF,
            0x00,
            (byte) 0xFF
        };
    }
}
