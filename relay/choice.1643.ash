// Relay override for the Hell's Bell Choir, run by Ezandora's Choice-Override.

import "relay/choice.ash";
import "relay/holiday.ash";

void main(string page_text_encoded) {
	write(page_text_encoded.choiceOverrideDecodePageText().hhDecorate());
}
